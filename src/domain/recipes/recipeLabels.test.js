import { describe, expect, it } from "vitest";

import { projectRecipes, recipeFieldsOf } from "./projectRecipes.js";
import { recipeLabels } from "./recipeLabels.js";
import { invalidRecipeField } from "./recipeRules.js";

const entry = (id, diets = [], allergens = [], origin = "catalogue") => ({
  id,
  diets,
  allergens,
  origin,
});
const byId = new Map(
  [
    entry("leaf"),
    entry("milk", ["animal"], ["milk"]),
    entry("ham", ["meat", "animal", "pork"]),
    entry("wine", ["alcohol"], ["sulphites"]),
    entry("cube", ["processed"], null),
    entry("mine", [], null, "own"),
  ].map((e) => [e.id, e]),
);
const labels = (...ids) =>
  recipeLabels({ lines: ids.map((ingredientId) => ({ ingredientId })) }, byId);

describe("what a recipe holds (markers)", () => {
  it("says vegan, without pork or alcohol, and homemade", () => {
    expect(labels("leaf")).toEqual({
      known: true,
      vegetarian: true,
      vegan: true,
      noPork: true,
      noAlcohol: true,
      homemade: true,
      allergens: [],
    });
  });

  it("finds animal products, pork, alcohol and allergens", () => {
    expect(labels("leaf", "milk", "wine")).toMatchObject({
      vegetarian: true,
      vegan: false,
      noAlcohol: false,
      allergens: ["milk", "sulphites"],
    });
    expect(labels("ham")).toMatchObject({ vegetarian: false, noPork: false });
  });

  it("says nothing it cannot know", () => {
    expect(labels("cube")).toMatchObject({ homemade: false, allergens: null });
    expect(labels("leaf", "mine")).toEqual({ known: false, allergens: null });
    expect(labels("lost")).toEqual({ known: false, allergens: null });
  });
});

const PROJECT = {
  id: "leaf-soup",
  title: { fr: "Soupe de feuilles", en: "Leaf soup" },
  servings: 4,
  meals: ["dinner"],
  prepMinutes: 10,
  cookMinutes: 20,
  restMinutes: null,
  lines: [{ ingredientId: "leaf", quantity: 300, unit: "g", optional: false }],
  steps: { fr: ["Couper.", "Cuire."], en: ["Cut.", "Cook."] },
  portable: false,
  equipment: [],
  mainIngredientId: "leaf",
  seasons: ["winter"],
  cost: 1,
  lowIn: ["fructans"],
};

describe("the recipes of the project", () => {
  it("read in the language of the interface, suspended or not", () => {
    const [fr] = projectRecipes([PROJECT], "fr", []);
    expect(fr).toMatchObject({
      origin: "project",
      title: "Soupe de feuilles",
      steps: "Couper.\nCuire.",
      language: "fr",
      state: "active",
      source: "project",
    });
    const [en] = projectRecipes([PROJECT], "en", ["leaf-soup"]);
    expect(en).toMatchObject({ title: "Leaf soup", state: "suspended" });
  });

  it("copy into a valid recipe of the user's own", () => {
    const [recipe] = projectRecipes([PROJECT], "en", []);
    const fields = recipeFieldsOf(recipe);
    expect(fields).not.toHaveProperty("id");
    expect(fields).not.toHaveProperty("origin");
    expect(fields).not.toHaveProperty("lowIn");
    expect(invalidRecipeField(fields)).toBeNull();
  });
});
