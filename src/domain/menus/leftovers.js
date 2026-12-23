// Leftovers (MEN-24, S11): a lunch or a dinner cooked for one more meal, a
// lunch or a dinner of the same day or of the two days after it.
const MAINS = ["lunch", "dinner"];
const MEALS_A_DAY = 4;
export const LEFTOVER_DAYS = 2;
/** How many meals of leftovers a week can ask the generation for. */
export const MAX_LEFTOVERS = 7;

const dayOf = (index) => Math.floor(index / MEALS_A_DAY);
const cooked = (slot) =>
  MAINS.includes(slot.meal) &&
  slot.state !== "noMeal" &&
  !slot.leftovers &&
  !slot.freeText;

/**
 * The meals whose leftovers can cover a slot: lunches and dinners before
 * it, up to two days before.
 * @param {object[]} slots The 28 slots.
 * @param {number} index The slot to cover.
 * @returns {number[]} Places of the meals, the nearest first.
 */
export function leftoverSources(slots, index) {
  if (!MAINS.includes(slots[index].meal)) {
    return [];
  }
  return slots
    .map((slot, place) => ({ slot, place }))
    .filter(
      ({ slot, place }) =>
        place < index &&
        dayOf(index) - dayOf(place) <= LEFTOVER_DAYS &&
        cooked(slot),
    )
    .map(({ place }) => place)
    .reverse();
}

/** @returns {number[]} The slots that eat the leftovers of a slot. */
export const dependents = (slots, index) =>
  slots
    .map((slot, place) => (slot.leftovers?.from === index ? place : null))
    .filter((place) => place !== null);

/** @returns {string|null} The recipe of a slot, or of its leftovers. */
export const servedRecipeId = (slots, index) => {
  const { leftovers, recipeId } = slots[index];
  return leftovers ? (slots[leftovers.from]?.recipeId ?? null) : recipeId;
};

// Every way to cover a slot to fill by a meal still to fill; a dinner
// eaten again at lunch the next day comes first.
function pairs(slots, open) {
  const found = [];
  slots.forEach((slot, target) => {
    if (!open(target)) {
      return;
    }
    for (const from of leftoverSources(slots, target)) {
      if (open(from) && dependents(slots, from).length === 0) {
        const usual =
          slot.meal === "lunch" && dayOf(target) - dayOf(from) === 1;
        found.push({
          from,
          target,
          usual: usual && slots[from].meal === "dinner",
        });
      }
    }
  });
  const usual = found.filter((pair) => pair.usual);
  return usual.length > 0 ? usual : found;
}

/**
 * Proposes meals of leftovers among the slots to fill, up to the number
 * wanted for the week, counting those already planned. A meal is cooked for
 * one more meal at most.
 * @param {object[]} slots The 28 slots, those to fill without a recipe.
 * @param {number} wanted Meals of leftovers wanted for the week.
 * @param {(index: number) => boolean} open Whether a slot can change.
 * @param {() => number} random Numbers from a seed.
 * @returns {object[]} The slots, some now of leftovers.
 */
export function proposeLeftovers(slots, wanted, open, random) {
  const result = [...slots];
  const free = (index) => open(index) && !result[index].leftovers;
  let missing = wanted - result.filter((slot) => slot.leftovers).length;
  for (; missing > 0; missing -= 1) {
    const found = pairs(
      result,
      (index) => free(index) && dependents(result, index).length === 0,
    );
    if (found.length === 0) {
      break;
    }
    const { from, target } = found[Math.floor(random() * found.length)];
    result[target] = {
      ...result[target],
      state: "leftovers",
      leftovers: { from, proposed: true },
    };
  }
  return result;
}
