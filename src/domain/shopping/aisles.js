/** The aisles, stored by code (DAT-09), in the order a new store starts with. */
export const AISLES = [
  "vegetables",
  "bakery",
  "meatFish",
  "chilled",
  "frozen",
  "savoury",
  "sweet",
  "drinks",
  "hygiene",
  "household",
  "other",
];

/**
 * Makes sure an order holds every aisle once, whatever was stored.
 * @param {string[]} [order] The order kept for a store.
 * @returns {string[]} The known aisles of the order, then the missing ones.
 */
export function completeOrder(order = []) {
  return [...new Set([...order, ...AISLES])].filter((aisle) =>
    AISLES.includes(aisle),
  );
}

/**
 * Moves an aisle by one place (CRS-21).
 * @param {string[]} order The current order.
 * @param {string} aisle The aisle to move.
 * @param {-1|1} step Up or down.
 * @returns {string[]} The new order, unchanged past either end.
 */
export function moveAisle(order, aisle, step) {
  const next = completeOrder(order);
  const from = next.indexOf(aisle);
  const to = from + step;
  if (from < 0 || to < 0 || to >= next.length) {
    return next;
  }
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/**
 * Groups items in the order they are met in a store. Items without an aisle
 * come first, so that they are noticed (CRS-24).
 * @param {object[]} items The items of a list.
 * @param {string[]} [order] The aisle order of the store.
 * @returns {{aisle: string|null, items: object[]}[]} The groups that hold items.
 */
export function groupByAisle(items, order) {
  const aisleOf = (item) => (AISLES.includes(item.aisle) ? item.aisle : null);
  return [null, ...completeOrder(order)]
    .map((aisle) => ({
      aisle,
      items: items.filter((item) => aisleOf(item) === aisle),
    }))
    .filter((group) => group.items.length > 0);
}
