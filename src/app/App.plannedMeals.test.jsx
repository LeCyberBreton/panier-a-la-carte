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

// The days of the week tested are still to come (MEN-30).
vi.mock("../domain/menus/today.js", () => ({ today: () => "2026-12-07" }));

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
const box = async (name) => {
  if (!screen.queryByRole("dialog")) {
    fireEvent.click(
      await screen.findByRole("button", { name: /^Meals planned: / }),
    );
  }
  return screen.findByRole("checkbox", { name });
};
const monday = () =>
  screen.findByRole("region", { name: "Monday, December 7" });

describe("the meals to plan (MEN-32)", () => {
  it("hides a meal from every week, and brings it back as it was", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 2, { recipeId: "herb-omelette" });
    const before = await week();
    mount("#/menus/2026-12-07");
    expect(within(await monday()).getAllByRole("listitem")).toHaveLength(4);
    fireEvent.click(await box("Afternoon snack"));
    await waitFor(async () =>
      expect(within(await monday()).getAllByRole("listitem")).toHaveLength(3),
    );
    expect(await storage.settings.getPlannedMeals()).not.toContain("snack");
    expect(await week()).toEqual(before);
    fireEvent.click(await box("Afternoon snack"));
    await waitFor(async () =>
      expect(within(await monday()).getByText(/omelette/i)).toBeInTheDocument(),
    );
  });

  it("keeps at least one meal", async () => {
    for (const meal of ["breakfast", "lunch", "snack"]) {
      await storage.settings.setMealPlanned(meal, false);
    }
    await storage.settings.setMealPlanned("dinner", false);
    mount("#/menus/2026-12-07");
    expect(await box("Dinner")).toBeDisabled();
    expect(await box("Dinner")).toBeChecked();
  });

  it("fills and undoes only the planned meals", async () => {
    await storage.settings.setMealPlanned("breakfast", false);
    await storage.settings.setMealPlanned("snack", false);
    mount("#/menus/2026-12-07");
    const button = await screen.findByRole("button", {
      name: "Pick the missing meals",
    });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    const undo = await screen.findByRole("button", { name: "Undo" });
    const { slots } = await week();
    const meals = slots.filter((s) => s.recipeId).map((s) => s.meal);
    expect(new Set(meals)).toEqual(new Set(["lunch", "dinner"]));
    expect(slots).toHaveLength(28);
    fireEvent.click(undo);
    await waitFor(async () =>
      expect((await week()).slots.some((s) => s.recipeId)).toBe(false),
    );
  });

  it("offers to update a list already made", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 2, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07/list");
    fireEvent.click(
      await screen.findByRole("button", { name: "Make the shopping list" }),
    );
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/shopping\//));
    await storage.settings.setMealPlanned("snack", false);
    window.location.hash = "#/menus/2026-12-07/list";
    const removed = await screen.findByRole("region", { name: "To take out" });
    expect(within(removed).getByText(/^egg/)).toBeVisible();
  });

  it("is chosen before a week is prepared", async () => {
    mount("#/menus/2026-12-14");
    fireEvent.click(await box("Breakfast"));
    await waitFor(async () => expect(await box("Breakfast")).not.toBeChecked());
    fireEvent.click(screen.getByRole("button", { name: "Prepare this week" }));
    const day = await screen.findByRole("region", {
      name: "Monday, December 14",
    });
    expect(within(day).getAllByRole("listitem")).toHaveLength(3);
  });

  it("offers to plan a hidden meal reached from a recipe", async () => {
    await storage.settings.setMealPlanned("snack", false);
    mount("#/menus/2026-12-07/2");
    fireEvent.click(
      await screen.findByRole("button", { name: "Plan this meal" }),
    );
    expect(
      await screen.findByRole("button", { name: "No meal" }),
    ).toBeVisible();
    expect(await storage.settings.getPlannedMeals()).toContain("snack");
  });
});
