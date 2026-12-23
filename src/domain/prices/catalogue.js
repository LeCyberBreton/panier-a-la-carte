import { itemKey } from "../shopping/itemKey.js";
import { DEFAULT_THRESHOLD } from "./alerts.js";
import { recordsOf } from "./history.js";
import { variation } from "./unitPrice.js";

// Below this, a change reads as 0.0 %.
const NONE = 0.05;

// How a price moved since the former one of the same store (REF-31).
function changeAt(history, index, threshold) {
  const record = history[index];
  const before = history.slice(0, index);
  const previous = before.findLast((one) => one.storeId === record.storeId);
  if (!previous) {
    return { kind: before.length === 0 ? "first" : "firstHere" };
  }
  const percent = variation(record, previous);
  if (percent === null) {
    return { kind: "incomparable" };
  }
  if (Math.abs(percent) < NONE) {
    return { kind: "same" };
  }
  if (Math.abs(percent) < threshold) {
    return { kind: "minor", percent };
  }
  return { kind: percent > 0 ? "up" : "down", percent };
}

/**
 * The prices of a product, the latest first, with how each one moved.
 * @param {object[]} records Every price record.
 * @param {string} productId The product.
 * @param {{storeId?: string|null, threshold?: number}} [options] With a
 *   store, only its prices are listed (REF-32).
 * @returns {{record: object, change: {kind: "first"|"firstHere"|
 *   "incomparable"|"same"|"minor"|"up"|"down", percent?: number}}[]}
 */
export function priceHistory(records, productId, options = {}) {
  const { storeId = null, threshold = DEFAULT_THRESHOLD } = options;
  const history = recordsOf(records, productId);
  return history
    .map((record, index) => ({
      record,
      change: changeAt(history, index, threshold),
    }))
    .filter(({ record }) => !storeId || record.storeId === storeId)
    .reverse();
}

/**
 * The products that have a price, grouped by article (REF-30). In a group, the
 * one bought last comes first; articles are in alphabetical order.
 * @param {{products: object[], records: object[]}} data Everything noted.
 * @param {{storeId?: string|null, threshold?: number,
 *   language?: string}} [options] The store looked at, if only one.
 * @returns {{key: string, label: string, entries: {product: object,
 *   record: object, change: object}[]}[]}
 */
export function priceCatalogue({ products, records }, options = {}) {
  const entries = products
    .map((product) => {
      const [latest] = priceHistory(records, product.id, options);
      return latest && { product, ...latest };
    })
    .filter(Boolean)
    .sort((a, b) => b.record.date.localeCompare(a.record.date));
  const groups = new Map();
  for (const entry of entries) {
    const key = itemKey(entry.product.label);
    const label = entry.product.label;
    const group = groups.get(key) ?? { key, label, entries: [] };
    group.entries.push(entry);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) =>
    a.label.localeCompare(b.label, options.language),
  );
}
