import { catalogue } from "../../data/catalogue/catalogue.js";
import { shopCount } from "../../domain/shopping/shopCount.js";

const UNITS = new Map(
  catalogue.ingredients
    .filter(({ shop }) => shop)
    .map(({ id, shop }) => [id, shop]),
);

/**
 * How the food of an item is counted in a shop.
 * @param {{ingredientId?: string|null}} item The item.
 * @returns {{weightG: number, names: Record<string, string[]>}|undefined} The
 *   usual weight of one and its names, if it is counted.
 */
export const shopUnitOf = (item) => UNITS.get(item.ingredientId);

/** @returns {number|null} How many to take, or null when it is weighed. */
export const countOf = (item) => shopCount(item, shopUnitOf(item));

/**
 * The quantity of an item as in a shop, such as "2 oignons" (CRS-17).
 * @param {object} item The item.
 * @param {string} language The language shown.
 * @returns {string|null} The text, or null when its weight is to be shown.
 */
export function countText(item, language) {
  const count = countOf(item);
  if (count === null) {
    return null;
  }
  const [one, many] = shopUnitOf(item).names[language];
  return `${count} ${count === 1 ? one : many}`;
}

/** @returns {string|null} The name of what is counted, such as "oignons". */
export const manyName = (item, language) =>
  countOf(item) === null ? null : shopUnitOf(item).names[language][1];

/**
 * Whether the count hides a change of quantity: 75 g and 100 g are both one
 * onion. The weights are then shown.
 * @param {object} before The item before.
 * @param {object} after The item after.
 */
export const countHides = (before, after) =>
  before.quantity !== after.quantity && countOf(before) === countOf(after);

/**
 * An item the menus ask for that is not on a list yet, or with another
 * quantity: it is counted like those of the list.
 * @param {object} item The item.
 * @param {number|null} [quantity] What the menus ask for now.
 */
export const asAsked = (item, quantity = item.quantity) => ({
  ...item,
  quantity,
  weekQuantity: quantity,
});
