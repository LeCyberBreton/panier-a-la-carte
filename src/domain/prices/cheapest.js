import { itemKey } from "../shopping/itemKey.js";
import { recordsOf } from "./history.js";
import { unitPrice } from "./unitPrice.js";

const key = (one) => `${one.productId}/${one.storeId}`;

// The latest record of each product in each store that is known.
function latestByStore(label, products, records) {
  const wanted = itemKey(label);
  const ids = new Set(
    products.filter((one) => itemKey(one.label) === wanted).map(({ id }) => id),
  );
  const latest = new Map();
  for (const id of ids) {
    for (const record of recordsOf(records, id)) {
      if (record.storeId) {
        latest.set(key(record), record);
      }
    }
  }
  return [...latest.values()];
}

/**
 * The store where an article is cheapest among the prices known (CRS-25).
 * Prices are compared per measure and before any discount (REF-05, REF-07),
 * in the measure of the most recent price. Nothing is said unless two stores
 * are known, for it would tell nothing.
 * @param {string} label The article.
 * @param {{products: object[], records: object[],
 *   stores: {id: string}[]}} known Everything noted, and the stores held.
 * @returns {{record: object, storeId: string}|null} The record that is the
 *   lowest, or null.
 */
export function cheapestStore(label, { products, records, stores }) {
  const held = new Set(stores.map(({ id }) => id));
  const latest = latestByStore(label, products, records).filter((one) =>
    held.has(one.storeId),
  );
  if (latest.length === 0) {
    return null;
  }
  const newest = latest.reduce((a, b) => (b.date > a.date ? b : a));
  const { measure } = unitPrice(newest);
  const comparable = latest
    .map((record) => ({ record, unit: unitPrice(record) }))
    .filter(({ unit }) => unit.measure === measure);
  const storeIds = new Set(comparable.map(({ record }) => record.storeId));
  if (storeIds.size < 2) {
    return null;
  }
  const [best] = comparable.sort((a, b) => a.unit.cents - b.unit.cents);
  return { record: best.record, storeId: best.record.storeId };
}
