import { fireEvent, render, screen } from "@testing-library/react";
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
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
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

describe("a past week copied (MEN-26)", () => {
  it("prepares the week, then points out what to check again", async () => {
    const past = await storage.weeks.create("2026-08-03", [alex.id]);
    await storage.weeks.setSlot(past.id, 5, {
      recipeId: "grilled-sardines-potatoes",
      state: "locked",
    });
    mount("#/menus/2026-12-07");
    const select = await screen.findByLabelText("Week to copy");
    expect(select).toHaveDisplayValue("Week of August 3");
    fireEvent.click(screen.getByRole("button", { name: "Copy this week" }));
    expect(
      await screen.findByText(/^Copied from the week of August 3/),
    ).toBeVisible();
    const week = await storage.weeks.forMonday("2026-12-07");
    expect(week.slots[5]).toMatchObject({
      date: "2026-12-08",
      recipeId: "grilled-sardines-potatoes",
    });
    expect(
      screen.getByRole("link", { name: "Lunch on Tuesday, December 8" }),
    ).toHaveAccessibleDescription(/^Grilled sardines.*Out of season/);
  });
});
