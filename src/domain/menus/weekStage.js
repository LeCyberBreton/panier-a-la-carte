// Where a household stands in its week: the menus, then the list, then the
// shopping (A13). The home page shows the next step, and only that one.
import { servedRecipeId } from "./leftovers.js";

/**
 * How many meals of a week have something to eat: a dish, the leftovers of
 * one, or a free meal.
 * @param {object[]|null|undefined} slots The slots, as the household plans
 *   them.
 * @returns {number} The meals chosen.
 */
export const chosenMeals = (slots) =>
  (slots ?? []).filter(
    (slot, index) =>
      slot.state !== "noMeal" &&
      Boolean(slot.freeText || servedRecipeId(slots, index)),
  ).length;

/**
 * The step a week is at.
 * @param {{meals: number, needs: number, list: object|null}} week How many
 *   meals are chosen, how many foods they need, and the list of the week.
 * @returns {"menus"|"list"|"nothing"|"trip"|"done"} The menus to choose, the
 *   list to make, nothing to buy, the shopping to do, or all of it done.
 */
export function stageOf({ meals, needs, list }) {
  if (list) {
    return list.state === "closed" ? "done" : "trip";
  }
  if (meals === 0) {
    return "menus";
  }
  return needs > 0 ? "list" : "nothing";
}

/**
 * Whether the home page looks at the week after: once its menus have begun,
 * unless the shopping of this week is still to do.
 * @param {{nextMeals: number, list: object|null}} weeks The meals chosen for
 *   the week after, and the list of this week.
 * @returns {boolean} True for the week after.
 */
export const looksAhead = ({ nextMeals, list }) =>
  nextMeals > 0 && list?.state !== "open";
