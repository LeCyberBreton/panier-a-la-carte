import { describe, expect, it } from "vitest";

import { recipeFields } from "./fixtures.js";
import { emptyRecipeForm, readRecipeForm, recipeToForm } from "./recipeForm.js";

describe("the form of a recipe (REC-01)", () => {
  it("starts good all year, active, personal, in the interface language", () => {
    const form = emptyRecipeForm("fr");
    expect(form).toMatchObject({
      language: "fr",
      seasons: ["spring", "summer", "autumn", "winter"],
      state: "active",
      source: "personal",
      lines: [],
    });
  });

  it("gives back a stored recipe unchanged once read again", () => {
    const fields = recipeFields();
    expect(readRecipeForm(recipeToForm(fields))).toEqual({ fields });
  });

  it("reads numbers typed with a comma, and empty optional fields as null", () => {
    const form = recipeToForm(recipeFields());
    form.lines[0].quantity = "2,5";
    form.restMinutes = " ";
    form.steps = "  ";
    form.cost = "";
    const { fields } = readRecipeForm(form);
    expect(fields.lines[0].quantity).toBe(2.5);
    expect(fields).toMatchObject({
      restMinutes: null,
      steps: null,
      cost: null,
    });
  });

  it("asks for a quantity on every line", () => {
    const form = recipeToForm(recipeFields());
    form.lines[1].quantity = "";
    expect(readRecipeForm(form)).toEqual({ error: "quantity" });
  });

  it("refuses minutes or servings that are not whole numbers", () => {
    const form = recipeToForm(recipeFields());
    expect(readRecipeForm({ ...form, prepMinutes: "10.5" })).toEqual({
      error: "prepMinutes",
    });
    expect(readRecipeForm({ ...form, servings: "" })).toEqual({
      error: "servings",
    });
  });

  it("asks for the title first, and at least one ingredient", () => {
    const form = emptyRecipeForm("en");
    expect(readRecipeForm(form)).toEqual({ error: "title" });
    const named = {
      ...form,
      title: "Soup",
      meals: ["lunch"],
      prepMinutes: "5",
    };
    expect(readRecipeForm(named)).toEqual({ error: "lines" });
  });
});
