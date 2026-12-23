import { describe, expect, it } from "vitest";

import { recipeFields } from "./fixtures.js";
import { invalidRecipeField, isRecipeLine } from "./recipeRules.js";

describe("the rules of a recipe (2.7)", () => {
  it("accepts a complete recipe", () => {
    expect(invalidRecipeField(recipeFields())).toBeNull();
  });

  it("names the first field to correct", () => {
    const cases = [
      [{ title: " " }, "title"],
      [{ servings: 0 }, "servings"],
      [{ meals: [] }, "meals"],
      [{ meals: ["lunch", "lunch"] }, "meals"],
      [{ prepMinutes: -1 }, "prepMinutes"],
      [{ cookMinutes: 1.5 }, "cookMinutes"],
      [{ lines: [] }, "lines"],
      [{ equipment: ["spoon"] }, "equipment"],
      [{ seasons: [] }, "seasons"],
      [{ state: "lost" }, "state"],
      [{ cost: 4 }, "cost"],
      [{ source: "web" }, "source"],
      [{ mainIngredientId: "root" }, "mainIngredientId"],
    ];
    for (const [change, field] of cases) {
      expect(invalidRecipeField(recipeFields(change)), field).toBe(field);
    }
  });

  it("accepts no resting time, no steps and no cost", () => {
    const bare = { restMinutes: null, steps: null, cost: null };
    expect(invalidRecipeField(recipeFields(bare))).toBeNull();
  });

  it("checks each line: ingredient, quantity, unit, optional", () => {
    const line = {
      ingredientId: "leaf",
      quantity: 2,
      unit: "g",
      optional: false,
    };
    expect(isRecipeLine(line)).toBe(true);
    expect(isRecipeLine({ ...line, quantity: 0 })).toBe(false);
    expect(isRecipeLine({ ...line, unit: "cup" })).toBe(false);
    expect(isRecipeLine({ ...line, optional: "no" })).toBe(false);
    expect(isRecipeLine(null)).toBe(false);
  });
});
