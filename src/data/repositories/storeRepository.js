import { completeOrder, moveAisle } from "../../domain/shopping/aisles.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";
import { createStorePath } from "./storePath.js";

/**
 * Reads and writes the stores and their aisle order (CRS-20, CRS-21).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createStoreRepository(database, { now = currentTime } = {}) {
  const table = database.table("store");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} The stores, oldest first. */
    async all() {
      return visibleRecords(await table.toArray());
    },

    /** @returns {Promise<object>} The new store, in the default aisle order. */
    async create(name) {
      const record = newRecord(
        { name, aisleOrder: completeOrder(), orderBy: null },
        { now },
      );
      await table.add(record);
      return record;
    },

    rename: (id, name) => change(id, () => ({ name })),
    // Moving an aisle takes the order back from the path (CRS-27).
    moveAisle: (id, aisle, step) =>
      change(id, (store) => ({
        aisleOrder: moveAisle(store.aisleOrder, aisle, step),
        orderBy: store.orderBy === "path" ? "hand" : (store.orderBy ?? null),
      })),
    ...createStorePath(database, now),
    remove,
    restore,
  };
}
