import { normalizeText } from "../../ingredients/normalize.js";

// What a written unit stands for, in a base unit (DAT-01). Spoons and cups
// are volumes: 15 ml, 5 ml and 240 ml.
const UNITS = [
  [["g", "gr", "gramme", "grammes", "gram", "grams"], "g", 1],
  [["kg", "kilo", "kilos", "kilogramme", "kilogrammes"], "g", 1000],
  [["mg"], "g", 0.001],
  [["ml", "millilitre", "millilitres", "milliliter", "milliliters"], "ml", 1],
  [["cl", "centilitre", "centilitres"], "ml", 10],
  [["dl", "decilitre", "decilitres"], "ml", 100],
  [["l", "litre", "litres", "liter", "liters"], "ml", 1000],
  [
    [
      "c a soupe",
      "c a s",
      "cas",
      "cuillere a soupe",
      "cuilleres a soupe",
      "cuil a soupe",
      "tbsp",
      "tbs",
      "tablespoon",
      "tablespoons",
    ],
    "ml",
    15,
  ],
  [
    [
      "c a cafe",
      "c a c",
      "cac",
      "cuillere a cafe",
      "cuilleres a cafe",
      "cuil a cafe",
      "tsp",
      "teaspoon",
      "teaspoons",
    ],
    "ml",
    5,
  ],
  [["cup", "cups"], "ml", 240],
  [["botte", "bottes", "bouquet", "bouquets", "bunch", "bunches"], "bunch", 1],
  [
    [
      "piece",
      "pieces",
      "pc",
      "pcs",
      "gousse",
      "gousses",
      "clove",
      "cloves",
      "tranche",
      "tranches",
      "slice",
      "slices",
    ],
    "piece",
    1,
  ],
  // A pinch or a dash gives no quantity: it is to be typed.
  [["pincee", "pincees", "pinch", "pinches", "trait", "dash"], null, null],
];

// Longest first, so that "c a soupe" wins over "c".
const WRITTEN = UNITS.flatMap(([names, unit, factor]) =>
  names.map((name) => ({ words: name.split(" "), unit, factor })),
).sort((a, b) => b.words.length - a.words.length);

/**
 * Reads a unit at the start of some words.
 * @param {string[]} words Normalized words (no accent, no punctuation).
 * @returns {{unit: string|null, factor: number|null, length: number}|null}
 *   The base unit, what one written unit is worth in it (null for a pinch),
 *   and how many words it took.
 */
export function readUnit(words) {
  const found = WRITTEN.find(({ words: unit }) =>
    unit.every((word, index) => words[index] === word),
  );
  return found
    ? { unit: found.unit, factor: found.factor, length: found.words.length }
    : null;
}

/** @returns {string[]} The words of a text, normalized. */
export const wordsOf = (text) => normalizeText(text).split(" ").filter(Boolean);
