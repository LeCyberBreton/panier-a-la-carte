import { readUnit, wordsOf } from "./units.js";

const FRACTIONS = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
// A number: "1", "1,5", "1.5", "1/2", "1 1/2", "½", "1½", or a range "2-3".
const NUMBER =
  /^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔]|\d+\/\d+)?(?:\s*(?:-|à|to)\s*(\d+(?:[.,]\d+)?))?/u;
const BULLET = /^\s*(?:[-•*–·]|\d+[.)](?=\s))\s*/u;
// Small words between a unit and a name: "de", "d'", "of"…
const LINKS = new Set(["de", "d", "du", "des", "of", "the"]);
const ARTICLES = new Set(["un", "une", "a", "an"]);

function fraction(text) {
  if (!text) {
    return 0;
  }
  if (FRACTIONS[text]) {
    return FRACTIONS[text];
  }
  const [top, bottom] = text.split("/").map(Number);
  return bottom ? top / bottom : 0;
}

// The quantity at the start of a text, the larger end of a range.
function readNumber(text) {
  const match = NUMBER.exec(text);
  const [all, whole, part, upper] = match;
  if (!all.trim() || (!whole && !part)) {
    return { value: null, rest: text };
  }
  const value = upper
    ? Number(upper.replace(",", "."))
    : Number((whole ?? "0").replace(",", ".")) + fraction(part);
  return { value, rest: text.slice(all.length) };
}

/**
 * Reads a line of ingredients: "200 g de carottes", "1 ½ cups milk",
 * "2 oignons", "sel". A number without a unit counts pieces (REC-11).
 * @param {string} text The line as pasted.
 * @returns {{text: string, quantity: number|null, unit: string|null,
 *   name: string}} The quantity in a base unit, or null when there is none,
 *   and the words left for the name.
 */
export function readIngredientLine(text) {
  const clean = text.replace(BULLET, "").trim();
  const { value, rest } = readNumber(clean);
  const all = wordsOf(rest);
  // "une pincée de sel": an article stands where a number would.
  const words = value === null && ARTICLES.has(all[0]) ? all.slice(1) : all;
  const unit = readUnit(words);
  const after = unit ? words.slice(unit.length) : words;
  const name = after
    .filter((word, index) => index > 0 || !LINKS.has(word))
    .join(" ");
  if (value === null || unit?.unit === null) {
    const said = unit ? name : all.join(" ");
    return { text, quantity: null, unit: null, name: said };
  }
  return {
    text,
    quantity: Math.round(value * (unit?.factor ?? 1) * 1000) / 1000,
    unit: unit?.unit ?? "piece",
    name,
  };
}
