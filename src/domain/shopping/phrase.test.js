import { describe, expect, it } from "vitest";

import { readPhrase } from "./phrase.js";

// "label quantity unit" for each article, short to compare.
const read = (text, language = "fr", entries = []) =>
  readPhrase(text, language, entries).map(({ label, quantity, unit }) =>
    [label, quantity, unit].filter((part) => part !== null).join(" "),
  );

describe("the articles of a phrase in French (CRS-16)", () => {
  it.each([
    [
      "deux kilos de pommes, du lait et six œufs",
      ["Pommes 2000 g", "Lait", "Œufs 6 piece"],
    ],
    // A dictation often comes without a comma.
    [
      "deux kilos de pommes du lait et six œufs",
      ["Pommes 2000 g", "Lait", "Œufs 6 piece"],
    ],
    [
      "2 kg de pommes de terre des carottes une baguette",
      ["Pommes de terre 2000 g", "Carottes", "Baguette 1 piece"],
    ],
    ["500g de farine, 1,5 l de lait", ["Farine 500 g", "Lait 1500 ml"]],
    ["lait 2 litres", ["Lait 2000 ml"]],
    ["lait, 2 litres, pain", ["Lait 2000 ml", "Pain"]],
    ["œufs 6", ["Œufs 6 piece"]],
    ["œufs x6 et beurre", ["Œufs 6 piece", "Beurre"]],
    ["une douzaine d'œufs", ["Œufs 12 piece"]],
    ["une livre de beurre", ["Beurre 500 g"]],
    ["un demi-litre de crème", ["Crème 500 ml"]],
    ["un kilo et demi de poires et du sel", ["Poires 1500 g", "Sel"]],
    ["cinq cents grammes de riz", ["Riz 500 g"]],
    ["vingt-cinq bougies", ["Bougies 25 piece"]],
    ["une botte de radis", ["Radis 1 bunch"]],
    ["deux paquets de pâtes", ["Paquets de pâtes 2 piece"]],
    ["de l’huile d’olive et de la farine", ["Huile d'olive", "Farine"]],
    ["une tarte à la fraise", ["Tarte à la fraise 1 piece"]],
    ["il me faut du pain", ["Pain"]],
    ["un peu de sel", ["Sel"]],
    ["beurre demi-sel", ["Beurre demi-sel"]],
    ["yaourt 0%", ["Yaourt 0%"]],
    ["lait pain beurre", ["Lait", "Pain", "Beurre"]],
    ["tomate cerise", ["Tomate cerise"]],
    ["- pain\n- lait", ["Pain", "Lait"]],
    ["lait", ["Lait"]],
    ["  ", []],
  ])("reads « %s »", (text, wanted) => {
    expect(read(text)).toEqual(wanted);
  });

  it("keeps the names of the catalogue whole", () => {
    const entries = [{ names: { fr: "pâtes de riz et maïs" } }];
    expect(read("2 pâtes de riz et maïs et du sel", "fr", entries)).toEqual([
      "Pâtes de riz et maïs 2 piece",
      "Sel",
    ]);
  });
});

describe("the articles of a phrase in English (CRS-16)", () => {
  it.each([
    [
      "two kilos of apples, some milk and six eggs",
      ["Apples 2000 g", "Milk", "Eggs 6 piece"],
    ],
    [
      "a dozen eggs and a loaf of bread",
      ["Eggs 12 piece", "Loaf of bread 1 piece"],
    ],
    ["half a pound of butter", ["Butter 227 g"]],
    ["a bunch of radishes", ["Radishes 1 bunch"]],
    ["we need 2 l milk", ["Milk 2000 ml"]],
  ])("reads “%s”", (text, wanted) => {
    expect(read(text, "en")).toEqual(wanted);
  });
});
