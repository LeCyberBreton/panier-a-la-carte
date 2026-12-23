import { describe, expect, it } from "vitest";

import { readIngredientLine } from "./ingredientLine.js";

const read = (text) => {
  const { quantity, unit, name } = readIngredientLine(text);
  return [quantity, unit, name];
};

describe("a pasted line of ingredients (REC-11)", () => {
  it("reads quantity, unit and name, in French and in English", () => {
    expect(read("200 g de carottes")).toEqual([200, "g", "carottes"]);
    expect(read("1,5 kg pommes de terre")).toEqual([
      1500,
      "g",
      "pommes de terre",
    ]);
    expect(read("25 cl de lait")).toEqual([250, "ml", "lait"]);
    expect(read("2 c. à soupe d'huile d'olive")).toEqual([
      30,
      "ml",
      "huile d olive",
    ]);
    expect(read("1 tsp salt")).toEqual([5, "ml", "salt"]);
    expect(read("300 grams of rice")).toEqual([300, "g", "rice"]);
  });

  it("counts pieces when there is no unit", () => {
    expect(read("2 oignons")).toEqual([2, "piece", "oignons"]);
    expect(read("- 3 eggs")).toEqual([3, "piece", "eggs"]);
    expect(read("2 gousses d'ail")).toEqual([2, "piece", "ail"]);
  });

  it("reads fractions, decimals and ranges", () => {
    expect(read("½ citron")).toEqual([0.5, "piece", "citron"]);
    expect(read("1 1/2 cups milk")).toEqual([360, "ml", "milk"]);
    expect(read("1.5 l water")).toEqual([1500, "ml", "water"]);
    expect(read("2-3 carrots")).toEqual([3, "piece", "carrots"]);
    expect(read("2 à 3 carottes")).toEqual([3, "piece", "carottes"]);
  });

  it("keeps a line without a quantity, to be corrected", () => {
    expect(read("Sel, poivre")).toEqual([null, null, "sel poivre"]);
    expect(read("• une pincée de sel")).toEqual([null, null, "sel"]);
    expect(read("1 pinch of saffron")).toEqual([null, null, "saffron"]);
  });
});
