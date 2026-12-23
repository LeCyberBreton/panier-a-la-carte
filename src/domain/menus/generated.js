import { fillable } from "./generate.js";

/**
 * How many meals a generation changed.
 * @param {object[]} before The slots before.
 * @param {object[]} after The slots after.
 * @returns {number} The slots that are not the same.
 */
export function countChanged(before, after) {
  return after.filter(
    (slot, index) => JSON.stringify(slot) !== JSON.stringify(before[index]),
  ).length;
}

/**
 * Whether two lists of slots are the same, so that undoing a generation does
 * not discard what was changed after it.
 * @param {object[]} one A list of slots.
 * @param {object[]} other Another.
 * @returns {boolean} True when they are equal.
 */
export const sameSlots = (one, other) =>
  JSON.stringify(one) === JSON.stringify(other);

/**
 * Whether a week still has meals to choose: the main action of the week is
 * then to choose them, else to make the shopping list (SIM-12).
 * @param {object[]} slots The slots of the week.
 * @returns {boolean} True when a slot that can hold a recipe has none.
 */
export const hasMealsToPick = (slots) =>
  slots.some((slot) => fillable(slot) && !slot.recipeId);
