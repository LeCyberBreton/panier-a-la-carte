import { PEOPLE } from "./portions.js";

// Beyond these, an address was typed by hand or is damaged.
const MOST_PORTIONS = 200;
const MOST_MEALS = 9;

const near = (value) => Number(value.toFixed(2));
const numberOf = (text) =>
  /^\d+(\.\d+)?$/.test(text ?? "") ? Number(text) : null;

/**
 * For how many a recipe is made: who eats, the portions they take (a child
 * counts for less than one) and the meals it is cooked for, with its leftovers.
 * @typedef {{people: number, portions: number, meals: number}} Amount
 */

/**
 * @param {number} people A number of people who each take one portion.
 * @returns {Amount} The amount for them, for one meal.
 */
export const amountFor = (people) => ({ people, portions: people, meals: 1 });

/**
 * The same dish for more or fewer people: each takes as much as before.
 * @param {Amount} amount The amount so far.
 * @param {number} people The people it is now for.
 * @returns {Amount} The new amount.
 */
export const withPeople = (amount, people) => ({
  ...amount,
  people,
  portions: (amount.portions * people) / amount.people,
});

/**
 * The address of the sheet of a recipe, or of its cooking, for an amount.
 * @param {string} id The recipe.
 * @param {Amount|null} [amount] For how many; none leaves it to the recipe.
 * @param {"for"|"cook"} [screen] The sheet, or its cooking.
 * @returns {string} The address.
 */
export function recipeAddress(id, amount = null, screen = "for") {
  if (!amount) {
    return `#/recipes/${id}${screen === "cook" ? "/cook" : ""}`;
  }
  const { people, meals } = amount;
  const portions = near(amount.portions);
  const parts = [people];
  if (portions !== people || meals > 1) parts.push(portions);
  if (meals > 1) parts.push(meals);
  return `#/recipes/${id}/${screen}/${parts.join("/")}`;
}

/**
 * Reads the end of such an address.
 * @param {string[]} parts The people, then the portions and the meals if any.
 * @returns {Amount|null} The amount, or null when it makes no sense.
 */
export function readAmount([people, portions, meals]) {
  const read = {
    people: numberOf(people),
    portions: numberOf(portions ?? people),
    meals: numberOf(meals ?? "1"),
  };
  const valid =
    Number.isInteger(read.people) &&
    read.people >= PEOPLE.least &&
    read.people <= PEOPLE.most &&
    read.portions > 0 &&
    read.portions <= MOST_PORTIONS &&
    Number.isInteger(read.meals) &&
    read.meals >= 1 &&
    read.meals <= MOST_MEALS;
  return valid ? read : null;
}
