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
const choose = (group, label, value) =>
  fireEvent.change(within(group).getByLabelText(label), { target: { value } });
const settled = (check) => waitFor(async () => check(await week()));

// Each test makes its changes in a row, without waiting for the screen to
// show the first one.
describe("changes made one right after the other", () => {
  it("are all kept in the times of a day, then copied (MEN-01, MEN-03)", async () => {
    mount("#/menus/times");
    const tuesday = await screen.findByRole("group", { name: "Tuesday" });
    const copy = screen.getByRole("group", { name: "Copy the times of a day" });
    choose(copy, "Day to copy", "tuesday");
    fireEvent.click(within(copy).getByRole("checkbox", { name: "Friday" }));
    choose(tuesday, "Preparation", "45");
    choose(tuesday, "Cooking", "none");
    fireEvent.click(within(copy).getByRole("button", { name: "Copy" }));
    await waitFor(async () => {
      const limits = await storage.settings.getDayLimits();
      expect(limits.tuesday).toEqual({ prep: 45, cook: null });
      expect(limits.friday).toEqual({ prep: 45, cook: null });
    });
  });

  it.each([
    ["a meal", "#/menus/2026-12-07/5", (w) => w.slots[5].limits],
    [
      "a date",
      "#/menus/2026-12-07/2026-12-08",
      (w) => w.days["2026-12-08"].limits,
    ],
  ])("are all kept in the times of %s (MEN-05)", async (_, hash, limitsOf) => {
    mount(hash);
    const force = await screen.findByRole("checkbox", {
      name: "Force other times",
    });
    fireEvent.click(force);
    const group = force.closest("fieldset");
    await within(group).findByLabelText("Preparation");
    choose(group, "Preparation", "45");
    choose(group, "Cooking", "15");
    await settled((w) => expect(limitsOf(w)).toEqual({ prep: 45, cook: 15 }));
  });

  it("count in the meals picked: the leftovers wanted (MEN-24)", async () => {
    mount("#/menus/2026-12-07");
    const fill = await screen.findByRole("button", {
      name: "Pick the missing meals",
    });
    await waitFor(() => expect(fill).toBeEnabled());
    fireEvent.change(
      screen.getByLabelText("Meals of leftovers proposed a week"),
      { target: { value: "2" } },
    );
    fireEvent.click(fill);
    await settled((w) =>
      expect(w.slots.filter((slot) => slot.leftovers)).toHaveLength(2),
    );
  });
});
