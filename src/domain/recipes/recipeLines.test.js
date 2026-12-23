import { describe, expect, it } from "vitest";

import { emptyRecipeForm } from "./recipeForm.js";
import { addLine, changeLine, removeLine } from "./recipeLines.js";

const leaf = { id: "leaf", unit: "g" };
const stem = { id: "stem", unit: "piece" };

describe("the lines of a recipe form", () => {
  it("adds an ingredient in its own unit, the first one as main food", () => {
    const form = addLine(addLine(emptyRecipeForm("en"), leaf), stem);
    expect(form.lines).toEqual([
      { ingredientId: "leaf", quantity: "", unit: "g", optional: false },
      { ingredientId: "stem", quantity: "", unit: "piece", optional: false },
    ]);
    expect(form.mainIngredientId).toBe("leaf");
  });

  it("changes the quantity or the optional flag of one line", () => {
    const form = addLine(addLine(emptyRecipeForm("en"), leaf), stem);
    const changed = changeLine(form, 1, { quantity: "2", optional: true });
    expect(changed.lines[1]).toMatchObject({ quantity: "2", optional: true });
    expect(changed.lines[0]).toEqual(form.lines[0]);
  });

  it("gives the main food to the first line left when it is removed", () => {
    const form = addLine(addLine(emptyRecipeForm("en"), leaf), stem);
    expect(removeLine(form, 0)).toMatchObject({ mainIngredientId: "stem" });
    expect(removeLine(form, 1)).toMatchObject({ mainIngredientId: "leaf" });
    const none = removeLine(removeLine(form, 0), 0);
    expect(none).toMatchObject({ lines: [], mainIngredientId: "" });
  });
});
