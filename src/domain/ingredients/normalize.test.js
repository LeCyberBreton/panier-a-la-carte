import { describe, expect, it } from "vitest";

import { initialOf, normalizeText, searchWords } from "./normalize.js";

describe("normalizeText", () => {
  it("ignores case, accents, ligatures and punctuation", () => {
    expect(normalizeText("  Œuf À  l'Épeautre, bio ! ")).toBe(
      "oeuf a l epeautre bio",
    );
    expect(normalizeText("Crème fraîche")).toBe("creme fraiche");
  });

  it("gives an empty text for nothing to compare", () => {
    expect(normalizeText("  ,; ")).toBe("");
  });
});

describe("searchWords", () => {
  it("drops the plural of a long word, never of a short one", () => {
    expect(searchWords("Carottes")).toEqual(["carotte"]);
    expect(searchWords("riz")).toEqual(["riz"]);
    expect(searchWords("pois")).toEqual(["poi"]);
    expect(searchWords("pâtes de blé")).toEqual(["pate", "de", "ble"]);
  });

  it("gives the same words for the singular and the plural", () => {
    expect(searchWords("épinards")).toEqual(searchWords("épinard"));
    expect(searchWords("bananes")).toEqual(searchWords("banane"));
    expect(searchWords("noix")).toEqual(searchWords("noi"));
  });
});

describe("the letter of a name in the catalogue", () => {
  it("files a name under its first letter, without accent", () => {
    expect(initialOf("abricot")).toBe("A");
    expect(initialOf("Échalote")).toBe("E");
    expect(initialOf("Œuf")).toBe("O");
  });

  it("files a figure apart", () => {
    expect(initialOf("4 épices")).toBe("#");
  });
});
