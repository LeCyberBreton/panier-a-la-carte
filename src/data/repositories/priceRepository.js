import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

// A product sold in packages takes the size last seen.
async function keepSize(products, product, content, now) {
  const resized = !product.byWeight && product.quantity !== content.quantity;
  if (resized || product.unit !== content.unit) {
    const quantity = product.byWeight ? null : content.quantity;
    const change = { quantity, unit: content.unit, updatedAt: now() };
    await products.put({ ...product, ...change });
  }
}

function createProduct(label, content, now) {
  const { brand, byWeight, quantity, unit } = content;
  const size = byWeight ? null : quantity;
  const fields = { label, brand, byWeight, quantity: size, unit };
  return newRecord(fields, { now });
}

// The link belongs to the purchase of the item: its content keeps its date.
async function link(items, itemId, recordId, now) {
  const item = await items.get(itemId);
  const priceRecordIds = [...item.priceRecordIds, recordId];
  await items.put({ ...item, priceRecordIds, purchaseUpdatedAt: now() });
}

async function addPrice(tables, { item, productId, price }, now) {
  const { products, records, items } = tables;
  const { brand, byWeight, ...noted } = price;
  let product = productId ? await products.get(productId) : null;
  if (product) {
    await keepSize(products, product, noted, now);
  } else {
    product = createProduct(item.label, { ...price, brand, byWeight }, now);
    await products.add(product);
  }
  const fields = { ...noted, productId: product.id };
  const record = newRecord(
    { origin: "shelf", date: now(), ...fields },
    { now },
  );
  await records.add(record);
  await link(items, item.id, record.id, now);
  return record;
}

/**
 * Notes the price read on a receipt (C6). It becomes the last price of the
 * product, and stays apart from the item, whose own price keeps what was
 * expected.
 * @param {import("dexie").Table} records The price records.
 * @param {{productId: string, storeId: string|null, cents: number,
 *   quantity: number, unit: string}} price
 * @param {() => string} now Clock.
 * @returns {Promise<object>} The price record.
 */
async function notePriceFromReceipt(records, price, now) {
  const fields = { ...price, discountCents: 0, origin: "receipt" };
  const record = newRecord({ date: now(), ...fields }, { now });
  await records.add(record);
  return record;
}

/**
 * Reads and writes products and the prices noted for them.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createPriceRepository(database, { now = currentTime } = {}) {
  const tables = {
    products: database.table("product"),
    records: database.table("priceRecord"),
    items: database.table("shoppingItem"),
  };
  const all = Object.values(tables);
  const changes = recordChanges(database, tables.records, now);
  const { change, remove, restore } = changes;

  return {
    /** @returns {Promise<object[]>} Every product. */
    products: async () => visibleRecords(await tables.products.toArray()),
    /** @returns {Promise<object[]>} Every price noted. */
    records: async () => visibleRecords(await tables.records.toArray()),

    /**
     * Notes the price of an item, all at once or not at all (REF-12, REF-13).
     * @param {{item: {id: string, label: string}, productId: string|null,
     *   price: {cents: number, discountCents: number, quantity: number,
     *   unit: string, storeId: string|null, brand?: string|null,
     *   byWeight?: boolean}}} noted Without a product, one is created with
     *   the brand and the way it is sold.
     * @returns {Promise<object>} The price record.
     */
    add: (noted) =>
      database.transaction("rw", all, () => addPrice(tables, noted, now)),

    /** Notes the price read on a receipt (C6). */
    noteFromReceipt: (price) =>
      notePriceFromReceipt(tables.records, price, now),
    /** Corrects a noted price (REF-15). */
    update: (id, { cents, discountCents, quantity, unit, storeId }) =>
      change(id, () => ({ cents, discountCents, quantity, unit, storeId })),
    remove,
    restore,
  };
}
