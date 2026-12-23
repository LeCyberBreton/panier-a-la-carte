import { describe, expect, it } from "vitest";

import { noCriteria } from "../household/criteria.js";
import { BY_ID, person, recipe, week } from "./fixtures.js";
import { generateWeek } from "./generate.js";
import { recipeScore, weekState } from "./rank.js";

// Invented foods and guidelines: for these tests only.
const food = (id, more) => ({ id, unit: "g", thresholds: {}, ...more });
const byId = new Map([
  ...BY_ID,
  ...[
    food("kale", { foodGroup: "vegetables" }),
    food("salmon", { foodGroup: "oilyFish" }),
    food("beef", { foodGroup: "redMeat" }),
    food("butter", { saturatedFat: { gPer100g: 50 } }),
  ].map((entry) => [entry.id, entry]),
]);
const nutrition = {
  groups: {
    vegetables: { portionG: 80, counts: ["vegetables"] },
    oilyFish: { portionG: 100, counts: ["fish", "oilyFish"] },
    redMeat: { portionG: null, counts: ["redMeat"] },
  },
  guidelines: [
    { id: "vegetables", min: 14 },
    { id: "fish", min: 2 },
    { id: "oilyFish", min: 1 },
    { id: "redMeat", maxG: 500 },
  ],
};
const DINNER = { meal: "dinner", guests: ["lou"] };
const context = (lou = {}, more = {}) => ({
  byId,
  nutrition,
  brings: new Map(),
  people: new Map([["lou", person("lou", lou)]]),
  budget: null,
  ...more,
});
const rice = recipe("rice-bowl", [["rice", 80]], { mainIngredientId: "rice" });
const score = (r, chosen = [], lou = {}, more = {}) => {
  const ctx = context(lou, more);
  return recipeScore(r, DINNER, weekState(chosen, ctx), ctx);
};

describe("the ranking of the recipes (2.2, step 2)", () => {
  it("puts a main ingredient already in the week lower", () => {
    const other = recipe("rice-salad", [["rice", 80]], {
      mainIngredientId: "rice",
    });
    expect(score(rice, [{ recipe: other, meal: "lunch" }])).toBe(2);
    expect(score(rice, [{ recipe: other, meal: "breakfast" }])).toBe(0);
  });

  it("raises what the week lacks and lowers what passes a maximum (R11)", () => {
    const salmon = recipe("salmon", [["salmon", 120]], {
      mainIngredientId: "salmon",
    });
    expect(score(salmon)).toBeLessThan(score(rice));
    const beef = recipe("beef", [["beef", 300]], { mainIngredientId: "beef" });
    const stew = recipe("stew", [["beef", 300]], { mainIngredientId: "stew" });
    expect(score(beef, [{ recipe: stew, meal: "lunch" }])).toBe(3);
  });

  it("counts foods to avoid and saturated fat only for the guests (FOY-20)", () => {
    const kale = recipe("kale", [["kale", 80]], { mainIngredientId: "kale" });
    const avoid = { dislikes: [{ ingredientId: "kale", level: "avoid" }] };
    expect(score(kale, [], avoid) - score(kale)).toBe(2);
    const gone = context(avoid);
    const away = { ...DINNER, guests: [] };
    expect(recipeScore(kale, away, weekState([], gone), gone)).toBe(
      score(kale),
    );
    const rich = recipe("rich", [["butter", 20]], {
      mainIngredientId: "butter",
    });
    expect(score(rich)).toBe(0);
    expect(score(rich, [], { lessSaturatedFat: true })).toBe(2);
  });

  it("puts a recipe above the budget lower (FOY-16)", () => {
    const dear = recipe("dear", [["rice", 80]], {
      mainIngredientId: "x",
      cost: 3,
    });
    expect(score(dear, [], {}, { budget: 1 })).toBe(3);
    expect(score(dear, [], {}, { budget: 3 })).toBe(0);
  });
});

describe("a week generated with the ranking", () => {
  const mains = { meals: ["lunch", "dinner"] };
  const many = (count, prefix, lines, more = mains) =>
    Array.from({ length: count }, (_v, n) =>
      recipe(`${prefix}${n}`, lines, {
        ...more,
        mainIngredientId: `${prefix}${n}`,
      }),
    );
  const people = (lou) => new Map([["lou", { ...person("lou"), ...lou }]]);

  it("draws a food to avoid only when nothing else is close", () => {
    const slots = generateWeek({
      week: week(),
      recipes: [
        ...many(10, "r", [["rice", 80]]),
        ...many(10, "k", [["kale", 80]]),
      ],
      byId,
      people: people({
        ...noCriteria(),
        dislikes: [{ ingredientId: "kale", level: "avoid" }],
      }),
      dayLimits: null,
    });
    const kale = slots.filter((slot) => slot.recipeId?.startsWith("k"));
    expect(kale).toHaveLength(4);
  });

  it("fills a week from 200 recipes in less than a second", () => {
    const start = performance.now();
    const slots = generateWeek({
      week: week(),
      recipes: many(
        200,
        "r",
        [
          ["kale", 80],
          ["salmon", 50],
        ],
        {},
      ),
      byId,
      nutrition,
      people: people({}),
      dayLimits: null,
    });
    expect(performance.now() - start).toBeLessThan(1000);
    expect(slots.filter((slot) => slot.recipeId)).toHaveLength(28);
  });
});
