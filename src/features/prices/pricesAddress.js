/**
 * The address of the price screens; the store looked at stays in it.
 * @param {string|null} storeId The store, or null for all of them.
 * @param {string} [productId] The product whose history is wanted.
 */
export function pricesAddress(storeId, productId) {
  if (productId) {
    return `#/prices/${storeId ?? "all"}/${productId}`;
  }
  return storeId ? `#/prices/${storeId}` : "#/prices";
}
