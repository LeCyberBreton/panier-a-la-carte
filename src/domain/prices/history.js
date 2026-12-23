import { itemKey } from "../shopping/itemKey.js";

const byDate = (a, b) =>
  a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);

/**
 * The prices noted for a product, oldest first.
 * @param {object[]} records Every price record.
 * @param {string} productId The product.
 * @returns {object[]} Its records.
 */
export function recordsOf(records, productId) {
  return records.filter((one) => one.productId === productId).sort(byDate);
}

/**
 * The known products of an article, the one bought last first (REF-10).
 * @param {string} label The article.
 * @param {object[]} products Every product.
 * @param {object[]} records Every price record.
 * @returns {{product: object, last: object|undefined}[]}
 */
export function productsFor(label, products, records) {
  const key = itemKey(label);
  return products
    .filter((product) => itemKey(product.label) === key)
    .map((product) => ({
      product,
      last: recordsOf(records, product.id).at(-1),
    }))
    .sort((a, b) => (b.last?.date ?? "").localeCompare(a.last?.date ?? ""));
}
