import { describe, expect, it } from "vitest";

import { catalogue } from "../../../data/catalogue/catalogue.js";
import { durationsOf, partsOf } from "../../../domain/recipes/cookingSteps.js";

describe("the recipes of the project", () => {
  it("give the same times in French and in English", () => {
    for (const { id, steps } of catalogue.recipes) {
      steps.fr.forEach((step, index) => {
        const joined = partsOf(step).map(({ text }) => text);
        expect(joined.join("")).toBe(step);
        expect(durationsOf(steps.en[index]), `${id}, ${index + 1}`).toEqual(
          durationsOf(step),
        );
      });
    }
  });
});
