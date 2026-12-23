import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

/**
 * Reads and writes the checkouts: what was paid for the items taken in a
 * store, and what was expected (2.4).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createCheckoutRepository(database, { now = currentTime } = {}) {
  const table = database.table("checkout");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} Every checkout, oldest first. */
    async all() {
      return visibleRecords(await table.toArray());
    },

    /** @returns {Promise<object[]>} The checkouts of a list, oldest first. */
    async ofList(listId) {
      return visibleRecords(await table.where({ listId }).toArray());
    },

    /**
     * Keeps a checkout.
     * @param {object} content The fields of CHECKOUT_RULES.
     * @returns {Promise<object>} The record kept.
     */
    async add(content) {
      const record = newRecord({ receipt: null, ...content }, { now });
      await table.add(record);
      return record;
    },

    /**
     * Keeps the receipt check of a checkout (PRX-20 to PRX-25).
     * @param {string} id The checkout.
     * @param {{marks: object, extras: object[], checkedAt: string}} receipt
     */
    setReceipt: (id, receipt) => change(id, () => ({ receipt })),

    remove,
    restore,
  };
}
