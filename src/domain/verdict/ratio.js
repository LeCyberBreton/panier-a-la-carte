import { gramsOf } from "./grams.js";

/**
 * How much of the limit of one sub-group a line uses up.
 * @param {{entry: object, quantity: number}} line An ingredient and its
 *   quantity in a portion, in the base unit of the ingredient.
 * @param {string} subgroup The sub-group.
 * @returns {{ratio: number}|{unknown: "limit"|"conversion"}} The ratio: 0 when
 *   nothing is eaten or the ingredient has none of the sub-group, Infinity
 *   when no quantity is allowed, quantity over limit otherwise. Or why it
 *   cannot be told.
 */
export function ratioOf({ entry, quantity }, subgroup) {
  const limit = entry.thresholds[subgroup];
  if (!(quantity > 0)) {
    return { ratio: 0 };
  }
  if (!limit) {
    return { unknown: "limit" };
  }
  if (limit.free) {
    return { ratio: 0 };
  }
  // Any quantity is over a limit of zero: no need to know the grams.
  if (limit.limitG === 0) {
    return { ratio: Infinity };
  }
  const grams = gramsOf(entry, quantity);
  return grams === null
    ? { unknown: "conversion" }
    : { ratio: grams / limit.limitG };
}
