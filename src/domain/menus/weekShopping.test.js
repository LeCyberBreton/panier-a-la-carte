import { describe, expect, it } from "vitest";

import { BY_ID, person, recipe, week } from "./fixtures.js";
import { roundedQuantity, weekNeeds } from "./weekShopping.js";

const soup = recipe(
  "soup",
  [
    ["rice", 200],
    ["bean", 100],
  ],
  { servings: 4 },
);
const salad = recipe("salad", [["rice", 300]], { servings: 2 });
salad.lines.push({ ingredientId: "nut", quantity: 20, optional: true });
const context = {
  byRecipe: new Map([soup, salad].map((r) => [r.id, r])),
  byId: BY_ID,
  people: new Map([
    ["lou", person("lou")],
    ["kid", person("kid", { coefficient: 0.5 })],
  ]),
};
const base = () => {
  const made = week(["lou", "kid"]);
  made.slots[1] = { ...made.slots[1], recipeId: "soup" };
  made.slots[3] = { ...made.slots[3], recipeId: "salad", guests: ["lou"] };
  return made;
};
const of = (needs, id) => needs.find((need) => need.ingredientId === id);

describe("what a week needs to be bought (CRS-01, REC-30)", () => {
  it("adds up each ingredient over the meals, for the portions", () => {
    const needs = weekNeeds(base(), context);
    // Soup: 200 g × 1.5 / 4; salad: 300 g × 1 / 2.
    expect(of(needs, "rice")).toEqual({
      ingredientId: "rice",
      unit: "g",
      quantity: 225,
      meals: [
        { date: "2026-12-07", meal: "lunch" },
        { date: "2026-12-07", meal: "dinner" },
      ],
    });
    expect(of(needs, "bean").quantity).toBe(37.5);
    expect(of(needs, "nut")).toBeUndefined();
  });

  it("buys nothing for a dish cooked with what is left, unless it changes", () => {
    const made = base();
    made.slots[3] = { ...made.slots[3], atHand: "salad" };
    // Only the soup is left: 200 g × 1.5 / 4.
    expect(of(weekNeeds(made, context), "rice").quantity).toBe(75);
    made.slots[3] = { ...made.slots[3], recipeId: "soup" };
    expect(of(weekNeeds(made, context), "rice").quantity).toBe(125);
  });

  it("buys a recipe once for its leftovers, and the complements ticked", () => {
    const made = base();
    made.slots[5] = {
      ...made.slots[5],
      guests: ["lou"],
      state: "leftovers",
      leftovers: { from: 3, proposed: false },
      extras: [
        { kind: "nuts", ingredientId: "nut", quantity: 15, off: false },
        { kind: "fruit", ingredientId: "bean", quantity: 80, off: true },
      ],
    };
    made.slots[7] = { ...made.slots[7], state: "noMeal", recipeId: "soup" };
    const needs = weekNeeds(made, context);
    expect(of(needs, "rice").quantity).toBe(75 + 300);
    expect(of(needs, "rice").meals).toContainEqual({
      date: "2026-12-08",
      meal: "lunch",
    });
    expect(of(needs, "nut").quantity).toBe(15);
    expect(of(needs, "bean").quantity).toBe(37.5);
  });

  it("buys no cheese or dessert for a meal whose dish was taken out", () => {
    const made = base();
    const extras = [
      { kind: "cheese", ingredientId: "nut", quantity: 30, off: false },
    ];
    made.slots[3] = { ...made.slots[3], extras };
    expect(of(weekNeeds(made, context), "nut").quantity).toBe(30);
    made.slots[3] = { ...made.slots[3], recipeId: null, state: "toFill" };
    expect(of(weekNeeds(made, context), "nut")).toBeUndefined();
  });

  it("leaves out the days before the first one that counts", () => {
    const later = base();
    later.slots[5] = { ...later.slots[5], recipeId: "salad", guests: ["lou"] };
    const needs = weekNeeds(later, { ...context, from: "2026-12-08" });
    expect(needs).toHaveLength(1);
    expect(of(needs, "rice")).toMatchObject({
      quantity: 150,
      meals: [{ date: "2026-12-08", meal: "lunch" }],
    });
  });

  it("rounds to what can be bought (REC-31)", () => {
    expect(roundedQuantity(37.5, "g")).toBe(40);
    expect(roundedQuantity(2, "g")).toBe(5);
    expect(roundedQuantity(1.2, "piece")).toBe(2);
    expect(roundedQuantity(3, "piece")).toBe(3);
    expect(roundedQuantity(null, "g")).toBeNull();
  });
});
