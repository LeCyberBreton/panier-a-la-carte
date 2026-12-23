import { itemKey } from "../../domain/shopping/itemKey.js";
import { changeRecord, currentTime, newRecord } from "../records.js";

/**
 * Remembers the aisle chosen for a label, store by store (CRS-22). The
 * identifier comes from the store and the label, so that two devices that
 * correct the same article write the same record.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createAisleMemoryRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("aisleMemory");

  return {
    /**
     * @param {string|null} storeId The store, if any.
     * @param {string} label The article.
     * @returns {Promise<string|null>} The aisle chosen in that store, else the
     *   last one chosen anywhere.
     */
    async find(storeId, label) {
      const found = await table.where("label").equals(itemKey(label)).toArray();
      const known = found.filter((record) => !record.deletedAt);
      const latest = known.sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
      )[0];
      const own = known.find((record) => record.storeId === storeId);
      return (own ?? latest)?.aisle ?? null;
    },

    /** Keeps a correction made by the user. */
    async remember(storeId, label, aisle) {
      const key = itemKey(label);
      const id = `${storeId ?? ""}:${key}`;
      await database.transaction("rw", table, async () => {
        const current = await table.get(id);
        await table.put(
          current
            ? changeRecord(current, { aisle, deletedAt: null }, now)
            : newRecord({ storeId, label: key, aisle }, { id, now }),
        );
      });
    },
  };
}
