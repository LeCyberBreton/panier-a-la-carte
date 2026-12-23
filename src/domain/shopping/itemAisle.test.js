import { describe, expect, it } from "vitest";

import { ingredientOf, usualAisle } from "./itemAisle.js";

const entry = (fr, en, aisle, synonyms = []) => ({
  id: en,
  names: { fr, en },
  synonyms: { fr: synonyms, en: [] },
  aisle,
});
const entries = [
  entry("poivron", "bell pepper", "vegetables"),
  entry("poivre noir moulu", "black pepper", "savoury", ["poivron"]),
  entry("lait de coco", "coconut milk", "savoury"),
];

describe("usualAisle", () => {
  it("finds an ingredient of the catalogue by its name", () => {
    expect(usualAisle(entries, "poivron")).toBe("vegetables");
    expect(usualAisle(entries, "Poivrons")).toBe("vegetables");
    expect(usualAisle(entries, "bell pepper")).toBe("vegetables");
  });

  it("reads the whole name before an everyday word", () => {
    expect(usualAisle(entries, "Lait de coco")).toBe("savoury");
    expect(usualAisle(entries, "Lait")).toBe("chilled");
  });

  it("reads the ingredient that starts the label", () => {
    expect(usualAisle(entries, "poivron rouge")).toBe("vegetables");
  });

  it("finds an ingredient added by the user", () => {
    const own = {
      name: "Topinambour",
      names: null,
      synonyms: { fr: [], en: [] },
      aisle: "vegetables",
    };
    expect(usualAisle([...entries, own], "topinambours")).toBe("vegetables");
  });

  it("keeps everyday items, and leaves an unknown article unsorted", () => {
    expect(usualAisle(entries, "Liquide vaisselle")).toBe("household");
    expect(usualAisle(entries, "Ampoule")).toBeNull();
  });
});

describe("ingredientOf", () => {
  it("links a whole name or synonym, plural or not", () => {
    expect(ingredientOf(entries, "Poivrons")).toBe("bell pepper");
    expect(ingredientOf(entries, "coconut milk")).toBe("coconut milk");
  });

  it("links nothing on a part of a name", () => {
    expect(ingredientOf(entries, "poivron rouge")).toBeNull();
    expect(ingredientOf(entries, "Ampoule")).toBeNull();
  });

  it("links nothing when two ingredients share a synonym", () => {
    const spice = (id) => entry(id, id, "savoury", ["epice"]);
    expect(ingredientOf([spice("a"), spice("b")], "épice")).toBeNull();
  });
});
