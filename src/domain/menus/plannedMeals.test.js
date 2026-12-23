import { describe, expect, it } from "vitest";

import { BY_ID, person, recipe, week } from "./fixtures.js";
import { generateWeek } from "./generate.js";
import { hasMealsToPick } from "./generated.js";
import {
  changeShown,
  isSkippedMeals,
  mergeSlots,
  plannedMealsOf,
  plannedSlots,
} from "./plannedMeals.js";
import { weekNeeds } from "./weekShopping.js";

const MAINS = ["lunch", "dinner"];
const rice = recipe("rice-bowl", [["rice", 100]]);
const PEOPLE = new Map([["lou", person("lou")]]);
const needs = (slots) =>
  weekNeeds(
    { slots },
    { byRecipe: new Map([[rice.id, rice]]), byId: BY_ID, people: PEOPLE },
  );
const filled = (changes) => {
  const { slots } = week();
  Object.entries(changes).forEach(([index, own]) => {
    slots[index] = { ...slots[index], ...own };
  });
  return slots;
};
const dish = { recipeId: rice.id, state: "proposed" };

describe("the meals planned (MEN-32)", () => {
  it("are all of them at first, and never none", () => {
    const all = ["breakfast", "lunch", "snack", "dinner"];
    expect(plannedMealsOf(undefined)).toEqual(all);
    expect(plannedMealsOf(["snack"])).toEqual(["breakfast", "lunch", "dinner"]);
    expect(plannedMealsOf(all)).toEqual(all);
  });

  it("are read from a file only when some meal is left", () => {
    expect(isSkippedMeals([])).toBe(true);
    expect(isSkippedMeals(["snack", "breakfast"])).toBe(true);
    expect(isSkippedMeals(["brunch"])).toBe(false);
    expect(isSkippedMeals(["breakfast", "lunch", "snack", "dinner"])).toBe(
      false,
    );
    expect(isSkippedMeals(null)).toBe(false);
  });

  it("buy nothing for a skipped meal, and leave what is saved", () => {
    const saved = filled({ 0: dish, 1: dish });
    const copy = structuredClone(saved);
    const shown = plannedSlots(saved, MAINS);
    expect(needs(saved)[0].quantity).toBe(200);
    expect(needs(shown)[0]).toMatchObject({
      quantity: 100,
      meals: [{ date: "2026-12-07", meal: "lunch" }],
    });
    expect(saved).toEqual(copy);
    expect(plannedSlots(saved, plannedMealsOf([]))).toEqual(saved);
  });

  it("fill only the planned meals, and keep the dish of the others", () => {
    const saved = filled({ 0: dish });
    const shown = plannedSlots(saved, MAINS);
    const recipes = Array.from({ length: 14 }, (_v, n) =>
      recipe(`dish-${n}`, [["rice", 100]]),
    );
    const after = generateWeek({
      week: { ...week(), slots: shown },
      recipes,
      byId: BY_ID,
      people: PEOPLE,
      dayLimits: {},
    });
    expect(hasMealsToPick(after)).toBe(false);
    const kept = mergeSlots(saved, shown, after);
    expect(kept[0]).toBe(saved[0]);
    expect(kept[2]).toBe(saved[2]);
    expect(kept.filter((slot) => slot.recipeId)).toHaveLength(15);
  });

  it("cook the dish whose first meal is skipped, instead of its leftovers", () => {
    const eats = {
      state: "leftovers",
      leftovers: { from: 1, proposed: false },
    };
    const saved = filled({ 1: dish, 3: eats });
    const shown = plannedSlots(saved, ["dinner"]);
    expect(shown[3]).toMatchObject({
      recipeId: rice.id,
      leftovers: null,
      state: "locked",
    });
    expect(needs(shown)[0].quantity).toBe(100);
    // Taken out, it does not come back from the hidden meal.
    const change = changeShown(shown[3], { recipeId: null, state: "toFill" });
    const changed = { ...saved[3], ...change(saved[3]) };
    expect(changed).toMatchObject({ recipeId: null, leftovers: null });
    // Another change keeps the dish.
    expect(changeShown(shown[3], { picnic: true })(saved[3])).toMatchObject({
      recipeId: rice.id,
      picnic: true,
      leftovers: null,
    });
  });

  it("do not keep leftovers of a meal that now eats leftovers", () => {
    const eats = (from) => ({
      state: "leftovers",
      leftovers: { from, proposed: true },
    });
    const saved = filled({ 1: dish, 5: dish, 7: eats(5) });
    const shown = plannedSlots(saved, ["lunch"]);
    const after = [...shown];
    after[5] = { ...shown[5], recipeId: null, ...eats(1) };
    expect(mergeSlots(saved, shown, after)[7]).toMatchObject({
      state: "toFill",
      leftovers: null,
    });
  });
});
