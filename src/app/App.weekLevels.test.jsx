import { fireEvent, render, screen } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { today } from "../domain/menus/today.js";
import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const alex = await storage.people.create({ name: "Alex" });
  await storage.weeks.create("2026-12-07", [alex.id]);
});

afterEach(() => {
  today.mockReturnValue("2026-12-07");
  return Dexie.delete(`pac-${mode}`);
});

const mount = () => {
  window.location.hash = "#/menus/2026-12-07";
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

describe("the week of menus in two levels (LIS-01)", () => {
  it("shows every day when none is past", async () => {
    mount();
    await screen.findByRole("heading", { name: /Monday, December 7/ });
    expect(screen.queryByText(/Past days/)).toBeNull();
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(
      6,
    );
  });

  it("folds the days already past, and keeps the others open", async () => {
    today.mockReturnValue("2026-12-10");
    mount();
    const fold = await screen.findByText("Past days (3)");
    expect(
      screen.getByRole("heading", { name: /Monday, December 7/ }),
    ).not.toBeVisible();
    expect(
      screen.getByRole("heading", { name: /Thursday, December 10/ }),
    ).toBeVisible();
    fireEvent.click(fold);
    expect(
      screen.getByRole("heading", { name: /Monday, December 7/ }),
    ).toBeVisible();
  });

  it("shows a week wholly past as it is", async () => {
    today.mockReturnValue("2026-12-20");
    mount();
    await screen.findByRole("heading", { name: /Monday, December 7/ });
    expect(screen.queryByText(/Past days/)).toBeNull();
  });

  it("keeps one main action, the others folded under More actions (P10)", async () => {
    mount();
    expect(
      await screen.findByRole("button", { name: "Pick the missing meals" }),
    ).toBeVisible();
    expect(screen.getByText("More actions")).toBeVisible();
    for (const name of ["Propose another week", "Time per day"]) {
      expect(screen.getByText(name)).not.toBeVisible();
    }
    expect(
      screen.getByLabelText("Meals of leftovers proposed a week"),
    ).not.toBeVisible();
  });

  it("keeps both folds open while the tour of the menus runs", async () => {
    today.mockReturnValue("2026-12-10");
    mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: /^Help, guided tour: the menus/,
      }),
    );
    // The screen is inert while the tour runs: its headings are hidden from
    // the accessibility tree, but they must be shown.
    expect(
      await screen.findByRole("heading", {
        name: /Monday, December 7/,
        hidden: true,
      }),
    ).toBeVisible();
    expect(
      screen.getByLabelText("Meals of leftovers proposed a week"),
    ).toBeVisible();
  });
});
