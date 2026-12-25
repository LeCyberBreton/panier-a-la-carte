import { describe, expect, it } from "vitest";

import { BY_ID, person, recipe, week } from "./fixtures.js";
import { generateWeek } from "./generate.js";

// Invented foods and guidelines: for these tests only.
const food = (id, foodGroup, more = {}) => ({
  id,
  origin: "catalogue",
  unit: "g",
  foodGroup,
  diets: [],
  allergens: [],
  thresholds: BY_ID.get("rice").thresholds,
  course: null,
  ...more,
});
const dairy = { diets: ["animal"], allergens: ["milk"] };
const byId = new Map([
  ...BY_ID,
  ...[
    food("pear", "fruit"),
    food("plum", "fruit"),
    food("curd", "yoghurt", dairy),
    food("tomme", "cheese", dairy),
    food("hazelnut", "nuts", { allergens: ["nuts"] }),
  ].map((entry) => [entry.id, entry]),
]);
const nutrition = {
  groups: {
    fruit: { portionG: 80, counts: ["fruitVegetables"] },
    yoghurt: { portionG: 125, counts: ["dairy"] },
    cheese: { portionG: 30, counts: ["dairy"] },
    nuts: { portionG: 15, counts: ["nuts"] },
  },
  guidelines: [
    { id: "fruitVegetables", min: 3 },
    { id: "dairy", min: 2 },
    { id: "nuts", min: 1 },
  ],
};
const RECIPES = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]
  .map((id) => recipe(id, [["rice", 80]], { meals: ["lunch", "dinner"] }))
  .concat(recipe("porridge", [["rice", 40]], { meals: ["breakfast"] }))
  .concat(recipe("toast", [["rice", 40]], { meals: ["snack"] }));
const generate = (needs = {}, base = week()) =>
  generateWeek({
    week: base,
    recipes: RECIPES,
    byId,
    nutrition,
    people: new Map([["lou", person("lou", needs)]]),
    dayLimits: null,
  });
const extras = (slots) =>
  slots.flatMap((slot, index) =>
    (slot.extras ?? []).map((extra) => ({ ...extra, index, meal: slot.meal })),
  );

describe("the complements of the balance (M2)", () => {
  it("fill what the week lacks, one of a kind a meal, at the meals they suit", () => {
    const found = extras(generate());
    const fruit = found.filter((e) => e.kind === "fruit");
    expect(fruit.map((e) => e.index)).toEqual([2, 6, 10]);
    expect(new Set(fruit.map((e) => e.ingredientId)).size).toBe(2);
    const milk = found.filter((e) => e.kind === "dairy");
    expect(milk.map((e) => e.index)).toEqual([0, 4]);
    expect(milk.map((e) => e.ingredientId)).toEqual(["curd", "curd"]);
    expect(found.filter((e) => e.kind === "nuts")).toMatchObject([
      { index: 2, ingredientId: "hazelnut", quantity: 15, off: false },
    ]);
  });

  it("suit every guest: no nuts for an allergy, no dairy for a vegan", () => {
    const found = extras(generate({ allergens: ["nuts"], diets: ["vegan"] }));
    expect(found.map((e) => e.kind)).toEqual(["fruit", "fruit", "fruit"]);
  });

  it("stay on meals the generation keeps, and count when ticked", () => {
    const base = { ...week(), slots: generate() };
    base.slots[1] = {
      ...base.slots[1],
      state: "locked",
      extras: [
        { kind: "fruit", ingredientId: "pear", quantity: 80, off: true },
      ],
    };
    base.slots[3] = {
      ...base.slots[3],
      state: "locked",
      extras: [
        { kind: "dairy", ingredientId: "curd", quantity: 125, off: false },
      ],
    };
    const slots = generate({}, base);
    expect(slots[1].extras).toEqual(base.slots[1].extras);
    const found = extras(slots).filter((e) => !e.off);
    expect(found.filter((e) => e.kind === "fruit")).toHaveLength(3);
    expect(found.filter((e) => e.kind === "dairy")).toHaveLength(2);
  });

  it("go to no meal without a recipe", () => {
    const base = week();
    base.slots.forEach((slot, index) => {
      base.slots[index] = { ...slot, state: "noMeal" };
    });
    base.slots[2] = { ...base.slots[2], state: "toFill" };
    const slots = generate({}, base);
    expect(slots[2].recipeId).toBeTruthy();
    expect(extras(slots).map((e) => `${e.index}:${e.kind}`)).toEqual([
      "2:fruit",
      "2:dairy",
      "2:nuts",
    ]);
  });
});
