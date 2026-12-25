import { MEALS } from "../recipes/recipeRules.js";

/**
 * The meals the household plans, whatever the week: all of them unless some
 * were skipped. At least one is always planned.
 * @param {unknown} skipped The meals skipped, from the settings.
 * @returns {string[]} Meals of MEALS, in their order.
 */
export function plannedMealsOf(skipped) {
  const planned = MEALS.filter((meal) => !skipped?.includes(meal));
  return planned.length > 0 ? planned : MEALS;
}

/** @returns {boolean} Whether a value can be kept as the meals skipped. */
export const isSkippedMeals = (value) =>
  Array.isArray(value) &&
  value.every((meal) => MEALS.includes(meal)) &&
  new Set(value).size < MEALS.length;

// A slot of a meal not planned: like "no meal", and empty, so that its dish
// counts neither in the variety nor in the balance of the week.
const asSkipped = (slot) => ({
  ...slot,
  state: "noMeal",
  freeText: "",
  recipeId: null,
  leftovers: null,
  extras: [],
});

/**
 * Leftovers of a meal no longer cooked: the slot cooks the dish itself, kept
 * from the generation if it was chosen by hand or kept there.
 * @param {object} slot The slot that ate the leftovers.
 * @param {object} source The slot they came from.
 * @returns {object} The slot, which cooks.
 */
export function asCooked(slot, source) {
  const recipeId = source.state === "noMeal" ? null : (source.recipeId ?? null);
  const kept = source.state === "locked" || !slot.leftovers.proposed;
  const state = kept ? "locked" : "proposed";
  return {
    ...slot,
    leftovers: null,
    recipeId,
    state: recipeId ? state : "toFill",
  };
}

/**
 * The slots of a week as the household plans them: those of a skipped meal
 * hold nothing, still at their place among the 28. What is saved does not
 * change, so that a meal planned again finds its dishes.
 * @param {object[]} slots The 28 slots, as saved.
 * @param {string[]} planned The meals planned.
 * @returns {object[]} The 28 slots; those that do not differ are the same
 *   objects.
 */
export function plannedSlots(slots, planned) {
  const skipped = (slot) => !planned.includes(slot.meal);
  return slots.map((slot) => {
    if (skipped(slot)) {
      return asSkipped(slot);
    }
    const source = slot.leftovers && slots[slot.leftovers.from];
    return source && skipped(source) ? asCooked(slot, source) : slot;
  });
}

/**
 * The slots to save after a generation: only those it changed, the others
 * as they were, so that a skipped meal keeps its dish. One that ate the
 * leftovers of a meal which now eats leftovers itself is to fill again.
 * @param {object[]} saved The slots as saved.
 * @param {object[]} before The same, by plannedSlots.
 * @param {object[]} after The slots generated from them.
 * @returns {object[]} The 28 slots to save.
 */
export const mergeSlots = (saved, before, after) =>
  after.map((slot, index) => {
    if (slot !== before[index]) {
      return slot;
    }
    const kept = saved[index];
    const source = kept.leftovers && after[kept.leftovers.from];
    return source?.leftovers
      ? { ...kept, leftovers: null, state: "toFill" }
      : kept;
  });

/**
 * Changes to a slot shown by plannedSlots: one that cooks the dish of a
 * skipped meal first takes this dish as its own.
 * @param {object} shown The slot as shown.
 * @param {object|((saved: object) => object)} changes The changes.
 * @returns {(saved: object) => object} The changes to the saved slot.
 */
export const changeShown = (shown, changes) => (saved) => {
  const { leftovers, recipeId, state } = shown;
  const own = saved.leftovers && !leftovers;
  const base = own ? { ...saved, leftovers, recipeId, state } : saved;
  const changed = typeof changes === "function" ? changes(base) : changes;
  return own ? { leftovers, recipeId, state, ...changed } : changed;
};
