import { describe, expect, it } from "vitest";

import { alternatives } from "./alternatives.js";
import { BY_ID, person, recipe, week } from "./fixtures.js";
import { generateWeek } from "./generate.js";
import { slotCauses } from "./slotCauses.js";

const RECIPES = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
].map((id) => recipe(id, [["rice", 80]], { meals: ["lunch", "dinner"] }));
const BREAKFAST = recipe("porridge", [["rice", 40]], { meals: ["breakfast"] });
const context = (more = {}) => ({
  recipes: [...RECIPES, BREAKFAST],
  byId: BY_ID,
  people: new Map([["lou", person("lou")]]),
  dayLimits: null,
  ...more,
});
const recipeIds = (slots) => slots.map((slot) => slot.recipeId);

describe("the generation of a week (MEN-20 to MEN-25)", () => {
  it("gives the same menus for the same data and seed", () => {
    const first = generateWeek({ week: week(), ...context() });
    expect(recipeIds(first)).toEqual(
      recipeIds(generateWeek({ week: week(), ...context() })),
    );
    const other = generateWeek({ week: { ...week(), seed: 8 }, ...context() });
    expect(recipeIds(other)).not.toEqual(recipeIds(first));
  });

  it("uses a main dish once, a breakfast four times, and leaves the rest to fill", () => {
    const slots = generateWeek({ week: week(), ...context() });
    const mains = slots.filter((slot) =>
      ["lunch", "dinner"].includes(slot.meal),
    );
    expect(new Set(recipeIds(mains)).size).toBe(14);
    const breakfasts = slots.filter((slot) => slot.meal === "breakfast");
    expect(breakfasts.filter((slot) => slot.recipeId)).toHaveLength(4);
    const snack = slots.find((slot) => slot.meal === "snack");
    expect(snack).toMatchObject({ recipeId: null, state: "toFill" });
  });

  it("keeps locked slots, free meals and no meal (MEN-21)", () => {
    const base = week();
    base.slots[1] = { ...base.slots[1], recipeId: "a", state: "locked" };
    base.slots[3] = { ...base.slots[3], freeText: "Restaurant" };
    base.slots[5] = { ...base.slots[5], state: "noMeal" };
    const slots = generateWeek({ week: base, ...context() });
    expect(slots[1]).toMatchObject({ recipeId: "a", state: "locked" });
    expect(slots[3].recipeId).toBeNull();
    expect(slots[5].state).toBe("noMeal");
    expect(recipeIds(slots).filter((id) => id === "a")).toHaveLength(1);
  });

  it("fills only the empty slots when asked", () => {
    const base = week();
    base.slots[1] = { ...base.slots[1], recipeId: "n", state: "proposed" };
    const slots = generateWeek({ week: base, onlyEmpty: true, ...context() });
    expect(slots[1].recipeId).toBe("n");
  });

  it("offers three other recipes for a slot (MEN-22)", () => {
    const slots = generateWeek({ week: week(), ...context() });
    const filled = { ...week(), slots };
    const found = alternatives(filled, 1, context());
    expect(found).toHaveLength(0);
    const more = context({
      recipes: [
        ...RECIPES,
        ...["x", "y", "z", "w"].map((id) => recipe(id, [])),
      ],
    });
    const others = alternatives(filled, 1, more);
    expect(others).toHaveLength(3);
    expect(others.map((r) => r.id)).not.toContain(slots[1].recipeId);
  });

  it("generates a week in less than a second with 200 recipes", () => {
    const many = Array.from({ length: 200 }, (_x, n) =>
      recipe(`r${n}`, [
        ["rice", 80],
        ["bean", 20],
      ]),
    );
    const strict = person("lou", {
      fodmap: { ...person("x").fodmap, gos: "limit" },
    });
    const start = performance.now();
    generateWeek({
      week: week(),
      ...context({ recipes: many, people: new Map([["lou", strict]]) }),
    });
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe("the cause of a slot left to fill (MEN-25)", () => {
  it("counts the recipes each reason keeps away, the most first", () => {
    const lou = person("lou", { allergens: ["nuts"] });
    const recipes = [
      recipe("nuts", [["nut", 5]], { meals: ["snack"] }),
      recipe("nuts2", [["nut", 5]], { meals: ["snack"] }),
      recipe("long", [], { meals: ["snack"], cookMinutes: 90 }),
    ];
    const causes = slotCauses(week(), 2, {
      ...context({ recipes, people: new Map([["lou", lou]]) }),
    });
    expect(causes).toEqual([
      { code: "allergen", personId: "lou", detail: "nuts", count: 2 },
      { code: "time", personId: undefined, detail: null, count: 1 },
    ]);
  });
});
