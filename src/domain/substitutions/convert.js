import { gramsOf } from "../verdict/grams.js";

/** Quantities are shown to the hundredth: that is what a kitchen can weigh. */
const round = (value) => Math.round(value * 100) / 100;

/**
 * The quantity of a replacement for a quantity of the ingredient it replaces.
 * The ratio is in grams, so both quantities go through grams; when a piece
 * has no weight or a liquid no density, nothing is guessed.
 * @param {object} from The ingredient replaced.
 * @param {number} quantity Its quantity, in its base unit.
 * @param {object} to The replacement.
 * @param {number} ratio Grams of replacement for one gram replaced.
 * @returns {number|null} The quantity of the replacement in its base unit, or
 *   null when a conversion is unknown.
 */
export function replacementQuantity(from, quantity, to, ratio) {
  const grams = gramsOf(from, quantity);
  const perUnit = gramsOf(to, 1);
  if (grams === null || perUnit === null) {
    return null;
  }
  return round((grams * ratio) / perUnit);
}
