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

// Monday is past; the other days are still to come.
vi.mock("../domain/menus/today.js", () => ({ today: () => "2026-12-08" }));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let before;
const week = () => storage.weeks.forMonday("2026-12-07");

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const alex = await storage.people.create({ name: "Alex" });
  const { id } = await storage.weeks.create("2026-12-07", [alex.id]);
  const dish = { recipeId: "herb-omelette", state: "proposed" };
  await storage.weeks.setSlot(id, 3, dish);
  await storage.weeks.setSlot(id, 5, { freeText: "Restaurant" });
  await storage.weeks.setSlot(id, 7, { ...dish, state: "locked" });
  before = (await week()).slots;
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const open = async () => {
  window.location.hash = "#/menus/2026-12-07";
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "More actions" }));
  fireEvent.click(await screen.findByRole("button", { name: "Delete meals" }));
  await screen.findByRole("heading", { name: "Delete meals" });
};
const box = (name) => screen.getByRole("checkbox", { name });
const button = (name) => screen.getByRole("button", { name });
const holding = async () =>
  (await week()).slots.flatMap((slot, index) =>
    slot.recipeId || slot.freeText ? [index] : [],
  );

describe("deleting several meals of a week", () => {
  it("ticks a meal, a day or the whole week", async () => {
    await open();
    expect(button("Delete the ticked meals")).toBeDisabled();
    fireEvent.click(box(/^Lunch on Tuesday, December 8/));
    const tuesday = box("The whole day: Tuesday, December 8");
    expect(tuesday).toBePartiallyChecked();
    expect(box("The whole week")).toBePartiallyChecked();
    fireEvent.click(tuesday);
    expect(box(/^Dinner on Tuesday, December 8/)).toBeChecked();
    expect(button("Delete 2 meals")).toBeEnabled();
    fireEvent.click(box("The whole week"));
    expect(box(/^Dinner on Monday, December 7/)).toBeChecked();
    expect(button("Delete 3 meals")).toBeEnabled();
    fireEvent.click(box("The whole week"));
    expect(button("Delete the ticked meals")).toBeDisabled();
  });

  it("folds the days past, and says how many of their meals are ticked", async () => {
    await open();
    const monday = box(/^Dinner on Monday, December 7/);
    expect(monday).not.toBeVisible();
    expect(box(/^Lunch on Tuesday, December 8/)).toBeVisible();
    fireEvent.click(box("The whole week"));
    expect(screen.getByText("1 meal ticked")).toBeVisible();
    fireEvent.click(screen.getByRole("heading", { name: "Past days (1)" }));
    expect(monday).toBeVisible();
  });

  it("deletes nothing before the confirmation", async () => {
    await open();
    fireEvent.click(box("The whole week"));
    fireEvent.click(button("Delete 3 meals"));
    const dialog = await screen.findByRole("dialog", {
      name: "Delete 3 meals?",
    });
    expect(
      within(dialog).getByText("Tuesday, December 8: lunch and dinner"),
    ).toBeVisible();
    expect(
      within(dialog).getByText("Including 1 meal of a past day."),
    ).toBeVisible();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    // What was ticked still is.
    expect(button("Delete 3 meals")).toBeEnabled();
    expect((await week()).slots).toEqual(before);
  });

  it("deletes only the ticked meals, then can be undone", async () => {
    await open();
    fireEvent.click(box("The whole day: Tuesday, December 8"));
    fireEvent.click(button("Delete 2 meals"));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Delete 2 meals" }),
    );
    expect(await screen.findByText("2 meals deleted")).toBeVisible();
    expect(await holding()).toEqual([3]);
    fireEvent.click(button("Undo"));
    await waitFor(async () => expect((await week()).slots).toEqual(before));
  });

  it("says that a meal of leftovers will cook the dish itself", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 5, {
      freeText: "",
      leftovers: { from: 3, proposed: true },
      state: "leftovers",
    });
    await open();
    fireEvent.click(box("The whole day: Monday, December 7"));
    fireEvent.click(button("Delete 1 meal"));
    expect(
      await screen.findByText(
        "1 meal was to eat leftovers: its dish will be cooked that day.",
      ),
    ).toBeVisible();
  });

  it("is closed without a change", async () => {
    await open();
    fireEvent.click(box("The whole week"));
    fireEvent.click(button("Close"));
    await screen.findByRole("heading", { name: "Menus" });
    expect((await week()).slots).toEqual(before);
  });

  it("is not offered when the week holds no dish", async () => {
    const { id } = await week();
    await storage.weeks.setSlots(
      id,
      before.map((slot) => ({ ...slot, recipeId: null, freeText: "" })),
      0,
    );
    window.location.hash = "#/menus/2026-12-07";
    render(
      <I18nextProvider i18n={createI18n("en")}>
        <App storage={storage} />
      </I18nextProvider>,
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "More actions" }),
    );
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Delete meals" })).toBeNull();
  });
});
