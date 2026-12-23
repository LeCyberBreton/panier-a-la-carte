import { itemKey } from "./itemKey.js";

/**
 * The recurring item of an article, if there is one (CRS-07).
 * @param {string} label The article.
 * @param {object[]} recurring The recurring items kept.
 * @returns {object|undefined} The one of the same article (L3).
 */
export function recurringOf(label, recurring) {
  const key = itemKey(label);
  return recurring.find((one) => itemKey(one.label) === key);
}

/**
 * The labels that a list does not hold yet, to offer them in one tap (SIM-03).
 * @param {string[]} labels The everyday items to offer.
 * @param {object[]} items The items of the list, and others already offered.
 * @returns {string[]} The labels missing from them, in the same order.
 */
export function absentLabels(labels, items) {
  const present = new Set(items.map(({ label }) => itemKey(label)));
  return labels.filter((label) => !present.has(itemKey(label)));
}
