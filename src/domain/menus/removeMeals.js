import { dependents } from "./leftovers.js";
import { asCooked } from "./plannedMeals.js";

/**
 * The meals of a week that hold something to delete: a dish, the leftovers of
 * one, or a free meal. "No meal" holds nothing to see.
 * @param {object[]} slots The slots, as the household plans them.
 * @returns {number[]} Their places among the 28.
 */
export const removableMeals = (slots) =>
  slots.flatMap((slot, index) => {
    const holds = slot.freeText || slot.leftovers || slot.recipeId;
    return slot.state !== "noMeal" && holds ? [index] : [];
  });

/**
 * The meals that ate the leftovers of a meal deleted, and stay: they cook its
 * dish themselves, as when a meal is no longer planned (MEN-32).
 * @param {object[]} slots The slots.
 * @param {number[]} removed The places of the meals deleted.
 * @returns {number[]} Their places.
 */
export const leftToCook = (slots, removed) =>
  removed
    .flatMap((index) => dependents(slots, index))
    .filter((index) => !removed.includes(index));

// A meal to choose again, for the same people and within the same times.
const emptied = (slot) => ({
  ...slot,
  state: "toFill",
  freeText: "",
  recipeId: null,
  leftovers: null,
  extras: [],
  atHand: null,
});

/**
 * Deletes several meals of a week at once. A dish kept with "Keep this dish"
 * goes too when its meal is ticked.
 * @param {object[]} slots The 28 slots, as saved.
 * @param {number[]} removed The places of the meals to delete.
 * @returns {object[]} The 28 slots; those that do not change are the same
 *   objects.
 */
export function removeMeals(slots, removed) {
  const cooking = leftToCook(slots, removed);
  return slots.map((slot, index) => {
    if (removed.includes(index)) {
      return emptied(slot);
    }
    if (!cooking.includes(index)) {
      return slot;
    }
    const source = slots[slot.leftovers.from];
    // What was at home for the dish still is (DIS).
    return { ...asCooked(slot, source), atHand: source.atHand ?? null };
  });
}
