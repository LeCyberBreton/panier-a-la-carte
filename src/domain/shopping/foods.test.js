import { describe, expect, it } from "vitest";

import { foodOf } from "./foods.js";

describe("foodOf", () => {
  it("finds an everyday item in French or English, plural or not", () => {
    expect(foodOf("Carottes")).toEqual({
      picture: "carrot",
      aisle: "vegetables",
    });
    expect(foodOf("Œufs")?.picture).toBe("egg");
    expect(foodOf("Poireaux")?.picture).toBe("leek");
    expect(foodOf("eggs")?.picture).toBe("egg");
    expect(foodOf("Pâtes complètes")?.aisle).toBe("savoury");
  });

  it("reads the longest name first", () => {
    expect(foodOf("Pommes de terre")?.picture).toBe("potato");
    expect(foodOf("Pommes")?.picture).toBe("apple");
    expect(foodOf("Patate douce")?.picture).toBe("sweetPotato");
    expect(foodOf("Sardines à l'huile d'olive")?.picture).toBe("can");
    expect(foodOf("Sardines")?.picture).toBe("fish");
    expect(foodOf("Thon en boîte")?.picture).toBe("can");
    expect(foodOf("Thon frais")?.picture).toBe("fish");
    expect(foodOf("Pak-choï")?.picture).toBe("bokChoy");
  });

  it("does not show a fruit or a cheese as another food", () => {
    expect(foodOf("Orange")?.picture).toBe("orange");
    expect(foodOf("Clémentines")?.picture).toBe("orange");
    expect(foodOf("Citron")?.picture).toBe("lemon");
    expect(foodOf("Poire")?.picture).toBe("pear");
    const cheeses = [
      ...["Camembert", "Cantal", "Roquefort", "Brie", "Munster", "Beaufort"],
      ...["Ossau-iraty", "Feta", "Bleu d'Auvergne", "Fromage à pâte dure"],
    ];
    for (const name of cheeses) {
      expect(foodOf(name)?.picture, name).toBe("cheese");
    }
    expect(foodOf("Fromage blanc")?.picture).toBe("yogurt");
  });

  it("matches whole words only", () => {
    expect(foodOf("Paillettes")).toBeNull();
    expect(foodOf("Ampoule")).toBeNull();
    expect(foodOf("Yaourt à la grecque")?.picture).toBe("yogurt");
  });
});
