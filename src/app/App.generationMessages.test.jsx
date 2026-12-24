import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

const mount = () => {
  window.location.hash = "#/menus/2026-12-07";
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const week = () => storage.weeks.forMonday("2026-12-07");
const fill = async () => {
  const button = await screen.findByRole("button", {
    name: "Pick the missing meals",
  });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
};

describe("the generation says what it did, and can be undone (ERG-03, UX-02)", () => {
  it("tells how many meals were proposed, and puts the week back on request", async () => {
    mount();
    await fill();
    const status = await screen.findByText(/^\d+ meals? proposed$/);
    const filled = (await week()).slots.filter((slot) => slot.recipeId);
    expect(status).toHaveTextContent(`${filled.length} meal`);
    expect(filled.length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(async () =>
      expect((await week()).slots.filter((slot) => slot.recipeId)).toEqual([]),
    );
    await waitFor(() => expect(screen.queryByText(/proposed$/)).toBeNull());
  });

  it("offers nothing to undo when the week is opened again", async () => {
    const { unmount } = mount();
    await fill();
    await screen.findByText(/proposed$/);
    unmount();
    mount();
    await screen.findByRole("link", { name: "Lunch on Tuesday, December 8" });
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(screen.queryByText(/proposed$/)).toBeNull();
  });

  it("says so when no meal changed", async () => {
    // No recipe takes one minute: this meal stays to choose.
    const { id } = await week();
    await storage.weeks.setSlot(id, 5, { limits: { prep: 1, cook: 1 } });
    mount();
    await fill();
    await screen.findByText(/proposed$/);
    fireEvent.click(
      screen.getByRole("button", { name: "Pick the missing meals" }),
    );
    expect(await screen.findByText("No meal changed.")).toBeVisible();
  });
});
