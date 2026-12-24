import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const week = () => storage.weeks.forMonday("2026-12-07");

describe("the time limits of a date or a meal (MEN-04, MEN-05)", () => {
  it("make a date a free day, with the times of Sunday", async () => {
    mount("#/menus/2026-12-07/2026-12-08");
    fireEvent.click(
      await screen.findByRole("checkbox", {
        name: "Free day: the times of Sunday",
      }),
    );
    expect(
      await screen.findByText(
        "Times that apply: Preparation 60 minutes · cooking no limit",
      ),
    ).toBeVisible();
    expect((await week()).days["2026-12-08"].free).toBe(true);
    fireEvent.click(screen.getByRole("link", { name: "Back to the week" }));
    const tuesday = await screen.findByRole("region", {
      name: "Tuesday, December 8",
    });
    expect(
      within(tuesday).getByRole("link", {
        name: "Free day · Preparation 60 minutes · cooking no limit",
      }),
    ).toHaveAttribute("href", "#/menus/2026-12-07/2026-12-08");
  });

  it("force the times of a meal, over those of its date", async () => {
    mount("#/menus/2026-12-07/5");
    fireEvent.click(await screen.findByText("More choices"));
    const own = await screen.findByRole("group", {
      name: "Times of this meal",
    });
    expect(
      within(own).getByText(
        "Times that apply: Preparation 20 minutes · cooking 60 minutes",
      ),
    ).toBeVisible();
    fireEvent.click(
      within(own).getByRole("checkbox", { name: "Force other times" }),
    );
    fireEvent.change(await within(own).findByLabelText("Preparation"), {
      target: { value: "45" },
    });
    await waitFor(async () =>
      expect((await week()).slots[5].limits).toEqual({ prep: 45, cook: 60 }),
    );
    fireEvent.click(
      within(own).getByRole("checkbox", { name: "Force other times" }),
    );
    await waitFor(async () =>
      expect((await week()).slots[5].limits).toBeNull(),
    );
  });
});
