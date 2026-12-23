import { groupByAisle } from "./aisles.js";

const WAITING = ["todo", "inCart"];

/**
 * What is still to order or to receive, aisle by aisle.
 * @param {object[]} items The items of a list.
 * @returns {object[]} The items not yet received or declared missing.
 */
export function toOrder(items) {
  const waiting = items.filter((item) => WAITING.includes(item.status));
  return groupByAisle(waiting).flatMap((group) => group.items);
}

/**
 * Items as new ones still to buy, with their ingredient, so that "to watch"
 * still shows on them (JRN-36).
 * @param {object[]} items The items of a list.
 * @returns {{label: string, quantity: number|null, unit: string|null,
 *   aisle: string|null, storeId: string|null, ingredientId: string|null}[]}
 */
export const contentsAgain = (items) =>
  items.map(
    ({ label, quantity, unit, aisle, storeId, ingredientId = null }) => ({
      ...{ label, quantity, unit, aisle, storeId, ingredientId },
    }),
  );

/**
 * The items that did not arrive, to buy again (CRS-43).
 * @param {object[]} items The items of the list received.
 * @returns {ReturnType<typeof contentsAgain>} Their content.
 */
export const missingContents = (items) =>
  contentsAgain(items.filter((item) => item.status === "notFound"));

/** @returns {number} How many items have no outcome yet. */
export function pendingCount(items) {
  return items.filter((item) => WAITING.includes(item.status)).length;
}
