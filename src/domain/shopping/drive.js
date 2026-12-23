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
 * The items that did not arrive, as new items still to buy (CRS-43).
 * @param {object[]} items The items of the list received.
 * @returns {{label: string, quantity: number|null, unit: string|null,
 *   aisle: string|null, storeId: string|null}[]}
 */
export function missingContents(items) {
  return items
    .filter((item) => item.status === "notFound")
    .map(({ label, quantity, unit, aisle, storeId }) => ({
      label,
      quantity,
      unit,
      aisle,
      storeId,
    }));
}

/** @returns {number} How many items have no outcome yet. */
export function pendingCount(items) {
  return items.filter((item) => WAITING.includes(item.status)).length;
}
