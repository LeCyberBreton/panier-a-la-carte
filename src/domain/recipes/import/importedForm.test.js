import { describe, expect, it } from "vitest";

import { importedForm } from "./importedForm.js";

const pasted = {
  title: "Soup",
  servings: 2,
  prepMinutes: 10,
  cookMinutes: null,
  restMinutes: null,
  ingredients: [],
  steps: "Cook.",
};
const leaf = { id: "leaf", unit: "g" };
const stem = { id: "stem", unit: "piece" };

describe("the form made from a pasted recipe", () => {
  it("fills title, servings, times, steps and lines; third party, not shared", () => {
    const form = importedForm(
      pasted,
      [
        { entry: leaf, quantity: 300 },
        { entry: stem, quantity: null },
      ],
      "en",
    );
    expect(form).toMatchObject({
      title: "Soup",
      servings: "2",
      prepMinutes: "10",
      cookMinutes: "0",
      restMinutes: "",
      steps: "Cook.",
      mainIngredientId: "leaf",
      source: "thirdParty",
      shareable: false,
      lines: [
        { ingredientId: "leaf", quantity: "300", unit: "g", optional: false },
        { ingredientId: "stem", quantity: "", unit: "piece", optional: false },
      ],
    });
  });

  it("adds up an ingredient given twice", () => {
    const form = importedForm(
      pasted,
      [
        { entry: leaf, quantity: 300 },
        { entry: leaf, quantity: 50 },
      ],
      "en",
    );
    expect(form.lines).toEqual([
      { ingredientId: "leaf", quantity: "350", unit: "g", optional: false },
    ]);
  });
});
