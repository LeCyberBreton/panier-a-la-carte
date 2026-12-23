/**
 * The store an item is to be bought in. A store that was removed no longer
 * counts.
 * @param {{storeId?: string|null}} item The item.
 * @param {{id: string}[]} stores The stores that exist.
 * @returns {object|null} The store.
 */
export function storeOf(item, stores) {
  return stores.find((store) => store.id === item.storeId) ?? null;
}

/**
 * The items to see for a store: its own, and those of no store in particular
 * (CRS-23).
 * @param {object[]} items The items of a list.
 * @param {object|null} store The chosen store, or null for all of them.
 * @param {{id: string}[]} stores The stores that exist.
 * @returns {object[]} The items to show.
 */
export function itemsForStore(items, store, stores) {
  if (!store) {
    return items;
  }
  return items.filter((item) => {
    const own = storeOf(item, stores);
    return !own || own.id === store.id;
  });
}
