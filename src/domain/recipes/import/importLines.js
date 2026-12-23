import { readIngredientLine } from "./ingredientLine.js";
import { matchIngredient } from "./matchIngredient.js";
import { wordsOf } from "./units.js";

// A quantity given cooked, while the ingredient is weighed dry (R2).
const COOKED = new Set(["cuit", "cuite", "cuits", "cuites", "cooked"]);
const round = (value) => Math.round(value * 1000) / 1000;

/**
 * Puts a quantity in the unit an ingredient is counted in, with the weight of
 * a piece or the mass of a millilitre when needed.
 * @param {number} quantity The quantity read.
 * @param {string} unit Its base unit.
 * @param {object} entry The ingredient.
 * @returns {number|null} The quantity, or null when it cannot be converted.
 */
export function convertQuantity(quantity, unit, entry) {
  if (unit === entry.unit) {
    return quantity;
  }
  const factors = {
    "ml>g": entry.densityGPerMl,
    "g>ml": entry.densityGPerMl && 1 / entry.densityGPerMl,
    "piece>g": entry.pieceWeightG,
    "g>piece": entry.pieceWeightG && 1 / entry.pieceWeightG,
  };
  const factor = factors[`${unit}>${entry.unit}`];
  return factor ? round(quantity * factor) : null;
}

/**
 * Checks a pasted line against an ingredient: its quantity in the unit of the
 * ingredient, and what is left to correct: "ingredient", "quantity", "unit"
 * or "cooked" (R2).
 * @param {{text: string, read: object}} line The line and what was read.
 * @param {object|null} entry The ingredient it stands for, if known.
 * @returns {object} The line, with its ingredient, quantity and problems.
 */
export function checkLine({ text, read }, entry) {
  const problems = [];
  let quantity = null;
  if (!entry) {
    problems.push("ingredient");
  } else if (read.quantity === null) {
    problems.push("quantity");
  } else {
    quantity = convertQuantity(read.quantity, read.unit, entry);
    if (quantity === null) {
      problems.push("unit");
    }
  }
  // A cooked weight is no dry weight: it is left out, to be typed again.
  const cooked = wordsOf(text).some((word) => COOKED.has(word));
  if (entry?.state === "dry" && cooked) {
    problems.push("cooked");
    quantity = null;
  }
  return { text, read, entry, quantity, problems };
}

/**
 * Reads the pasted lines of ingredients and finds each in the catalogue
 * (REC-11, REC-12), saying what is left to correct (REC-13).
 * @param {string[]} texts The lines, as pasted.
 * @param {object[]} entries Every ingredient.
 * @returns {object[]} Each line, as `checkLine` gives it.
 */
export function importLines(texts, entries) {
  return texts.map((text) => {
    const read = readIngredientLine(text);
    return checkLine({ text, read }, matchIngredient(entries, read.name));
  });
}
