import { describe, expect, it } from "vitest";

import {
  cleanMeals,
  isBefore,
  isMealMark,
  keepMarks,
  proposedMeals,
} from "./meals.js";

const slot = (date, meal, extra = {}) => ({
  date,
  meal,
  guests: ["a"],
  state: "locked",
  freeText: "",
  recipeId: null,
  leftovers: null,
  ...extra,
});
const recipe = {
  id: "r1",
  title: "Chicken",
  lines: [
    { ingredientId: "chicken", optional: false },
    { ingredientId: "rice", optional: false },
    { ingredientId: "chicken", optional: false },
    { ingredientId: "parsley", optional: true },
  ],
};
const recipes = new Map([["r1", recipe]]);
const ask = (slots, extra = {}) =>
  proposedMeals({
    weeks: [{ slots }],
    recipes,
    personId: "a",
    at: "2026-12-10T21:00",
    ...extra,
  });

describe("the 24 hours before an entry (J6)", () => {
  it("run from the same time the day before, up to the entry", () => {
    expect(isBefore("2026-12-10", "dinner", "2026-12-10T21:00")).toBe(true);
    expect(isBefore("2026-12-10", "dinner", "2026-12-10T19:30")).toBe(true);
    expect(isBefore("2026-12-10", "dinner", "2026-12-10T19:00")).toBe(false);
    expect(isBefore("2026-12-09", "dinner", "2026-12-10T21:00")).toBe(false);
    expect(isBefore("2026-12-09", "dinner", "2026-12-10T19:30")).toBe(false);
    expect(isBefore("2026-12-09", "dinner", "2026-12-10T19:29")).toBe(true);
  });
});

describe("the meals proposed (JRN-04)", () => {
  it("are those of the window the person was a guest of, as eaten", () => {
    const slots = [
      slot("2026-12-10", "lunch", { recipeId: "r1" }),
      slot("2026-12-10", "snack", { freeText: " Fruit " }),
      slot("2026-12-10", "breakfast", { guests: ["b"], freeText: "Toast" }),
      slot("2026-12-10", "dinner", { state: "noMeal", freeText: "Out" }),
      slot("2026-12-08", "lunch", { recipeId: "r1" }),
      slot("2026-12-10", "breakfast", { state: "toFill" }),
    ];
    expect(ask(slots)).toEqual([
      {
        date: "2026-12-10",
        meal: "lunch",
        state: "eaten",
        name: "Chicken",
        ingredientIds: ["chicken", "rice"],
        eaten: "",
      },
      {
        date: "2026-12-10",
        meal: "snack",
        state: "eaten",
        name: "Fruit",
        ingredientIds: [],
        eaten: "",
      },
    ]);
  });

  it("give the recipe of the leftovers eaten, and nothing with no person", () => {
    const slots = [
      slot("2026-12-09", "dinner", { recipeId: "r1" }),
      slot("2026-12-10", "lunch", {
        state: "leftovers",
        leftovers: { from: 0 },
      }),
    ];
    expect(ask(slots).map(({ name }) => name)).toEqual(["Chicken"]);
    expect(ask(slots, { personId: null })).toEqual([]);
  });

  it("keep what was marked when proposed again", () => {
    const slots = [slot("2026-12-10", "lunch", { freeText: "Soup" })];
    const [meal] = ask(slots);
    const marked = [{ ...meal, state: "changed", eaten: "Pizza" }];
    expect(keepMarks(ask(slots), marked)[0]).toMatchObject({
      state: "changed",
      eaten: "Pizza",
    });
    expect(keepMarks(ask(slots), [])[0].state).toBe("eaten");
  });
});

describe("the meals kept with an entry (JRN-05)", () => {
  it("keep what was eaten instead only for a meal that changed", () => {
    const [meal] = ask([slot("2026-12-10", "lunch", { freeText: "Soup" })]);
    const kept = cleanMeals([
      { ...meal, state: "changed", eaten: " Pizza " },
      { ...meal, state: "skipped", eaten: "Pizza" },
    ]);
    expect(kept.map(({ eaten }) => eaten)).toEqual(["Pizza", ""]);
    expect(kept.every(isMealMark)).toBe(true);
  });

  it("are checked when read from a file", () => {
    const [meal] = ask([slot("2026-12-10", "lunch", { freeText: "Soup" })]);
    expect(isMealMark(meal)).toBe(true);
    expect(isMealMark({ ...meal, state: "lost" })).toBe(false);
    expect(isMealMark({ ...meal, meal: "brunch" })).toBe(false);
    expect(isMealMark({ ...meal, date: "10/12" })).toBe(false);
    expect(isMealMark({ ...meal, ingredientIds: [1] })).toBe(false);
  });
});
