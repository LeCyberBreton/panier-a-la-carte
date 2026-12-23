/**
 * The name of the store of a price. A store removed since keeps its prices.
 * @param {string|null} storeId The store of the price.
 * @param {{id: string, name: string}[]} stores The stores that exist.
 * @param {(key: string) => string} t Translations.
 */
export function storeName(storeId, stores, t) {
  if (!storeId) {
    return t("shopping.noStore");
  }
  const store = stores.find((one) => one.id === storeId);
  return store ? store.name : t("catalogue.removedStore");
}
