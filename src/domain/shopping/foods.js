import foods from "./foodWords.json";
import { itemKey } from "./itemKey.js";

// foodWords.json: everyday items, the drawing that shows them and the aisle
// where they are sold (SIM-01, SIM-02). Words are written as itemKey() leaves
// them, singular, in both languages; a word may also end in "s" or "x".
// Longer names come first, so that "pomme de terre" is not taken for an apple.

// A phrase is found when it starts a word of the label and ends one.
const matches = (label, word) =>
  new RegExp(`(^| )${word}(s|x)?( |$)`, "u").test(label);

/**
 * The drawing and the aisle of an everyday item, found from its label.
 * @param {string} label The label, as the user typed it.
 * @returns {{picture: string, aisle: string}|null} The drawing to show and
 *   the aisle where it is usually sold, or null for an unknown item.
 */
export function foodOf(label) {
  const key = itemKey(label).replace(/['’]/g, " ");
  const found = foods.find(({ words }) =>
    words.some((word) => matches(key, word)),
  );
  return found ? { picture: found.picture, aisle: found.aisle } : null;
}

/** The pictures that a label can lead to, for the drawings to cover. */
export const FOOD_PICTURES = foods.map(({ picture }) => picture);
