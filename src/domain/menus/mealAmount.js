import { PEOPLE } from "../recipes/portions.js";
import { dependents } from "./leftovers.js";
import { portions } from "./weekShopping.js";

/**
 * For how many the dish of a meal is cooked, as the shopping list counts it
 * (REC-30): the portions of its guests, and of the meals that eat its
 * leftovers. A meal of leftovers gives what was cooked for it.
 * @param {object[]} slots The slots of the week.
 * @param {number} index The meal.
 * @param {object[]} everyone The people of the household.
 * @returns {import("../recipes/recipeAddress.js").Amount|null} The amount, or
 *   null when nobody known eats.
 */
export function mealAmount(slots, index, everyone) {
  const cooked = slots[index].leftovers?.from ?? index;
  const people = new Map(everyone.map((person) => [person.id, person]));
  const eating = [cooked, ...dependents(slots, cooked)].map((i) => slots[i]);
  const guests = slots[cooked].guests.filter((id) => people.has(id));
  const total = eating.reduce(
    (sum, slot) => sum + portions(slot.guests, people),
    0,
  );
  return guests.length === 0
    ? null
    : {
        people: Math.min(guests.length, PEOPLE.most),
        portions: total,
        meals: eating.length,
      };
}
