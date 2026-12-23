import { describe, expect, it } from "vitest";

import { companions, missingGuidelines, recipeBrings } from "./nutrition.js";

const NUTRITION = {
  groups: {
    vegetables: { portionG: 80, counts: ["vegetables", "fruitVegetables"] },
    oilyFish: { portionG: 100, counts: ["fish", "oilyFish"] },
    leanFish: { portionG: 100, counts: ["fish"] },
    legumes: { portionG: 40, counts: ["legumes"] },
    milk: { portionG: 150, counts: ["dairy"] },
    cheese: { portionG: 30, counts: ["dairy"] },
    redMeat: { portionG: null, counts: ["redMeat"] },
    seasoning: { portionG: null, counts: [] },
  },
};
const food = (id, foodGroup, more = {}) => ({
  id,
  foodGroup,
  unit: "g",
  pieceWeightG: null,
  densityGPerMl: null,
  ...more,
});
const BY_ID = new Map(
  [
    food("leaf", "vegetables"),
    food("salmon", "oilyFish"),
    food("cod", "leanFish"),
    food("lentil", "legumes"),
    food("milk", "milk", { unit: "ml", densityGPerMl: 1.03 }),
    food("cheese", "cheese"),
    food("beef", "redMeat"),
    food("salt", "seasoning"),
    food("egg", "eggs", { unit: "piece" }),
  ].map((entry) => [entry.id, entry]),
);
const recipe = (id, servings, ...lines) => ({
  id,
  title: id,
  servings,
  state: "active",
  lines: lines.map(([ingredientId, quantity]) => ({ ingredientId, quantity })),
});

describe("what a recipe brings for the week", () => {
  it("counts whole portions of a serving, and grams of meat", () => {
    const stew = recipe("stew", 2, ["leaf", 340], ["beef", 300], ["salt", 4]);
    expect(recipeBrings(stew, BY_ID, NUTRITION)).toEqual({
      vegetables: 2,
      fruitVegetables: 2,
      redMeat: 150,
    });
  });

  it("adds up the dairy products before rounding down", () => {
    const gratin = recipe("gratin", 4, ["milk", 500], ["cheese", 80]);
    expect(recipeBrings(gratin, BY_ID, NUTRITION).dairy).toBe(1);
  });

  it("leaves out what cannot be weighed or is unknown", () => {
    const odd = recipe("odd", 1, ["egg", 2], ["mystery", 100]);
    expect(recipeBrings(odd, BY_ID, NUTRITION)).toEqual({});
  });
});

describe("the recipes to eat in the same week", () => {
  it("ask for fish with an oily one, or oily fish after a lean one", () => {
    expect(missingGuidelines({ vegetables: 1 })).toEqual([
      "legumes",
      "wholegrain",
      "fish",
      "dairy",
      "nuts",
    ]);
    expect(missingGuidelines({ fish: 1 })).toContain("oilyFish");
    expect(missingGuidelines({ fish: 1, oilyFish: 1 })).not.toContain(
      "oilyFish",
    );
  });

  it("together bring what is missing, the most first", () => {
    const cod = recipe("cod", 1, ["cod", 120]);
    const others = [
      recipe("salad", 1, ["leaf", 80]),
      recipe("dal", 1, ["lentil", 40], ["leaf", 80]),
      { ...recipe("pulse", 1, ["lentil", 40]), state: "suspended" },
      recipe("salmon", 1, ["salmon", 100]),
      recipe("cod again", 1, ["cod", 100]),
    ];
    const found = companions(cod, others, BY_ID, NUTRITION);
    expect(found).toEqual([
      { recipe: others[1], brings: ["vegetables", "legumes"] },
      { recipe: others[3], brings: ["oilyFish"] },
    ]);
  });

  it("offer oily fish to a recipe without fish", () => {
    const salad = recipe("salad", 1, ["leaf", 80]);
    const others = [
      recipe("cod", 1, ["cod", 100]),
      recipe("salmon", 1, ["salmon", 100]),
    ];
    const [first] = companions(salad, others, BY_ID, NUTRITION);
    expect(first).toEqual({ recipe: others[1], brings: ["fish", "oilyFish"] });
  });
});
