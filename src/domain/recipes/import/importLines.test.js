import { describe, expect, it } from "vitest";

import { convertQuantity, importLines } from "./importLines.js";
import { matchIngredient } from "./matchIngredient.js";

// Invented entries shaped as `resolveIngredients` gives them.
const entry = (id, fr, en, changes = {}) => ({
  id,
  names: { fr, en },
  synonyms: { fr: [], en: [] },
  unit: "g",
  state: "raw",
  pieceWeightG: null,
  densityGPerMl: null,
  ...changes,
});
const entries = [
  entry("carrot", "carotte", "carrot"),
  entry("leek", "poireau", "leek"),
  entry("onion", "oignon", "onion", { unit: "piece", pieceWeightG: 100 }),
  entry("olive-oil", "huile d'olive", "olive oil", {
    unit: "ml",
    densityGPerMl: 0.91,
  }),
  entry("white-rice", "riz blanc", "white rice", { state: "dry" }),
];
const idOf = (name) => matchIngredient(entries, name)?.id ?? null;
const one = (text) => importLines([text], entries)[0];

describe("finding a pasted ingredient in the catalogue (REC-12)", () => {
  it("knows the names and plurals of both languages", () => {
    expect(idOf("carottes")).toBe("carrot");
    expect(idOf("carrots")).toBe("carrot");
    expect(idOf("poireaux")).toBe("leek");
  });

  it("takes the longest name whose words are all in the line", () => {
    expect(idOf("huile d olive vierge extra")).toBe("olive-oil");
    expect(idOf("oignon rouge emince")).toBe("onion");
  });

  it("finds nothing for an unknown food", () => {
    expect(idOf("safran")).toBeNull();
  });
});

describe("the pasted lines of a recipe (REC-11 to REC-13)", () => {
  it("gives the quantity in the unit of the ingredient", () => {
    expect(one("300 g de carottes")).toMatchObject({
      quantity: 300,
      problems: [],
    });
    expect(one("2 c. à soupe d'huile d'olive")).toMatchObject({
      entry: expect.objectContaining({ id: "olive-oil" }),
      problems: [],
    });
  });

  it("says what is left to correct", () => {
    expect(one("1 pincée de safran").problems).toEqual(["ingredient"]);
    expect(one("carottes").problems).toEqual(["quantity"]);
  });

  it("flags a dry food given cooked (R2)", () => {
    expect(one("300 g de riz blanc cuit")).toMatchObject({
      problems: ["cooked"],
      quantity: null,
    });
    expect(one("80 g de riz blanc").problems).toEqual([]);
  });
});

describe("converting a quantity", () => {
  const piece = { unit: "piece", pieceWeightG: 50, densityGPerMl: null };
  const liquid = { unit: "ml", pieceWeightG: null, densityGPerMl: 1.03 };
  it("uses the weight of a piece or the mass of a millilitre", () => {
    expect(convertQuantity(100, "g", piece)).toBe(2);
    expect(convertQuantity(2, "piece", { ...piece, unit: "g" })).toBe(100);
    expect(convertQuantity(103, "g", liquid)).toBe(100);
  });

  it("gives up when nothing links the two units", () => {
    expect(convertQuantity(2, "piece", { ...liquid, unit: "g" })).toBeNull();
  });
});
