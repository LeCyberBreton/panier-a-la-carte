import { describe, expect, it } from "vitest";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { FIRST_FOODS, fridgeFoods } from "../../domain/fridge/foods.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";
import { foodOf } from "../../domain/shopping/foods.js";
import { DEFAULT_PANTRY } from "../../domain/shopping/pantry.js";
import english from "../../i18n/en/common.json";
import french from "../../i18n/fr/common.json";

const recipes = projectRecipes(catalogue.recipes, "fr", []);
const foods = fridgeFoods(recipes, DEFAULT_PANTRY);

describe("the foods of the recipes of the project (DIS-01)", () => {
  it("covers every ingredient, once", () => {
    const ids = foods.flatMap((food) => food.ids);
    expect(new Set(ids).size).toBe(ids.length);
    const known = new Set(catalogue.ingredients.map(({ id }) => id));
    expect(ids.filter((id) => !known.has(id))).toEqual([]);
    for (const { ingredientId } of recipes.flatMap(({ lines }) => lines)) {
      expect([...ids, ...DEFAULT_PANTRY]).toContain(ingredientId);
    }
  });

  it("starts with foods that all have a name and a drawing", () => {
    const first = foods.slice(0, FIRST_FOODS);
    expect(first).toHaveLength(FIRST_FOODS);
    for (const { key } of foods.filter(({ grouped }) => grouped)) {
      for (const { fridge } of [french, english]) {
        expect(fridge.food[key], key).toBeTruthy();
        expect(foodOf(fridge.food[key]), fridge.food[key]).not.toBeNull();
      }
    }
  });
});
