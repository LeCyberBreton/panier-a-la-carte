import { roundedQuantity } from "../menus/weekShopping.js";

/**
 * How much of each line a dish needs for those who eat (REC-30), rounded as
 * on a list (REC-31). With nobody in the household, for the number told
 * (DIS-06), else the recipe as written.
 * @param {object[]} lines Lines of the recipe.
 * @param {object} recipe The recipe.
 * @param {string[]} guests Who eats.
 * @param {Map<string, object>} people The people of the household.
 * @param {number} [eaters] How many eat when nobody is known.
 * @returns {{ingredientId: string, quantity: number|null, unit: string}[]}
 */
export function dishNeeds(lines, recipe, guests, people, eaters) {
  const portions = guests.reduce(
    (sum, id) => sum + (people.get(id)?.coefficient ?? 0),
    0,
  );
  const share = (portions || eaters || recipe.servings) / recipe.servings;
  return lines.map(({ ingredientId, quantity, unit }) => ({
    ingredientId,
    unit,
    quantity: roundedQuantity(
      quantity === null ? null : quantity * share,
      unit,
    ),
  }));
}
