/** Units quantities are stored in (DAT-01). */
export const BASE_UNITS = ["g", "ml", "piece", "bunch"];

// Units the user may type, with the base unit each one is stored in.
const INPUT_UNITS = {
  g: { base: "g", factor: 1 },
  kg: { base: "g", factor: 1000 },
  ml: { base: "ml", factor: 1 },
  l: { base: "ml", factor: 1000 },
  piece: { base: "piece", factor: 1 },
  bunch: { base: "bunch", factor: 1 },
};

// The larger unit a base quantity is shown in once it reaches one of it.
const LARGER_UNIT = { g: "kg", ml: "l" };

/** Names of the units the user can choose, in the order they are offered. */
export const INPUT_UNIT_NAMES = Object.keys(INPUT_UNITS);

const NUMBER = /^(\d+([.,]\d*)?|[.,]\d+)$/;
// Three decimals are enough in every unit, and hide binary rounding errors.
const round = (value) => Math.round(value * 1000) / 1000;

/**
 * Reads a typed number, with a comma or a point.
 * @param {string} text What the user typed.
 * @returns {number|null} The number, or null when it is not a positive one.
 */
export function parseQuantity(text) {
  const trimmed = text.trim();
  if (!NUMBER.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed.replace(",", "."));
  return Number.isFinite(value) && round(value) > 0 ? value : null;
}

/**
 * Converts a typed quantity to its base unit (CRS-02).
 * @param {number} value The quantity.
 * @param {string} unit One of INPUT_UNIT_NAMES.
 * @returns {{quantity: number, unit: string}} The quantity to store.
 */
export function toBaseQuantity(value, unit) {
  const { base, factor } = INPUT_UNITS[unit];
  return { quantity: round(value * factor), unit: base };
}

/**
 * Chooses the unit a stored quantity is read most easily in.
 * @param {number} quantity The quantity, in the base unit.
 * @param {string} unit The base unit.
 * @returns {{value: number, unit: string}} For example 1.2 and "kg".
 */
export function toShownQuantity(quantity, unit) {
  const larger = LARGER_UNIT[unit];
  if (!larger || quantity < INPUT_UNITS[larger].factor) {
    return { value: quantity, unit };
  }
  return { value: round(quantity / INPUT_UNITS[larger].factor), unit: larger };
}

// One touch of "−" or "+" (SIM-03): a piece, a bunch, 100 g, 250 ml.
const STEPS = { g: 100, ml: 250, piece: 1, bunch: 1 };

/**
 * The quantity a drawing of "Often bought" starts from, in a base unit: the
 * one kept for the item, else one piece (SIM-03).
 * @param {{quantity: number|null, unit: string|null}} item The item.
 * @returns {{quantity: number, unit: string}} The quantity to offer.
 */
export function startQuantity({ quantity, unit }) {
  return quantity && unit ? { quantity, unit } : { quantity: 1, unit: "piece" };
}

/**
 * One touch of "−" or "+": one step more or less, never below one step.
 * @param {number} quantity The quantity, in its base unit.
 * @param {string} unit The base unit.
 * @param {1|-1} direction More or less.
 * @returns {number} The new quantity.
 */
export function stepQuantity(quantity, unit, direction) {
  const step = STEPS[unit] ?? 1;
  const next = Math.round(quantity / step) * step + direction * step;
  return Math.max(step, next);
}

/** @returns {boolean} Whether "−" would bring nothing: one step is the least. */
export const isLeast = (quantity, unit) => quantity <= (STEPS[unit] ?? 1);
