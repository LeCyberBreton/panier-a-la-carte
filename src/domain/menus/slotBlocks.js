import { seasonOf } from "../recipes/seasons.js";
import { guestBlocks } from "./guestBlocks.js";

const over = (minutes, limit) => limit !== null && minutes > limit;

/**
 * Why a recipe cannot go in a slot of the menus: the kind of meal, a
 * suspended recipe, the season, the time limits, a picnic, and each guest
 * (2.2, step 1 of the generation). "To try" recipes are offered like the
 * others (R4).
 * @param {object} recipe The recipe, with its labels in `labels`.
 * @param {object} slot The slot, with its guests.
 * @param {{byId: Map<string, object>, people: Map<string, object>,
 *   limits: {prep: number|null, cook: number|null}}} context The
 *   ingredients, the people of the household, and the limits of the slot.
 * @returns {object[]} The reasons, each with a code; none when it fits.
 */
export function slotBlocks(recipe, slot, { byId, people, limits }) {
  const reasons = [];
  if (!recipe.meals.includes(slot.meal)) {
    reasons.push({ code: "meal" });
  }
  if (recipe.state === "suspended") {
    reasons.push({ code: "suspended" });
  }
  if (!recipe.seasons.includes(seasonOf(slot.date))) {
    reasons.push({ code: "season" });
  }
  if (
    over(recipe.prepMinutes, limits.prep) ||
    over(recipe.cookMinutes, limits.cook)
  ) {
    reasons.push({ code: "time" });
  }
  if (slot.picnic && !recipe.portable) {
    reasons.push({ code: "picnic" });
  }
  for (const id of slot.guests) {
    const person = people.get(id);
    if (person) {
      reasons.push(
        ...guestBlocks(recipe, person, { byId, labels: recipe.labels }),
      );
    }
  }
  return reasons;
}

/**
 * @param {object} recipe A recipe in a slot.
 * @param {{prep: number|null, cook: number|null}} limits Those of the slot.
 * @returns {boolean} Whether it now takes longer than allowed (MEN-07).
 */
export const tooLong = (recipe, limits) =>
  over(recipe.prepMinutes, limits.prep) ||
  over(recipe.cookMinutes, limits.cook);
