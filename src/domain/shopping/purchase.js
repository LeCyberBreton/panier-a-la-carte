/**
 * Sorts the items of a shopping trip: still to take, taken or replaced, and not
 * found (CRS-31, CRS-36).
 * @param {object[]} items The items shown.
 * @returns {{toTake: object[], taken: object[], notFound: object[]}}
 */
export function splitByPurchase(items) {
  const having = (...statuses) =>
    items.filter((item) => statuses.includes(item.status));
  return {
    toTake: having("todo", "inCart"),
    taken: having("taken", "replaced"),
    notFound: having("notFound"),
  };
}
