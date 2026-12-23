import { itemKey } from "../../domain/shopping/itemKey.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

/**
 * Reads and writes the recurring items: the articles kept to be added to a
 * list in one tap (CRS-07).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createRecurringRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("recurringItem");
  const { change } = recordChanges(database, table, now);
  const sameArticle = (label) => (one) => itemKey(one.label) === itemKey(label);

  return {
    /** @returns {Promise<object[]>} The recurring items, oldest first. */
    async all() {
      return visibleRecords(await table.toArray());
    },

    /** Keeps an item as recurring; one article is kept once. */
    async add({ label, quantity, unit, storeId }) {
      const content = { label, quantity, unit, storeId: storeId ?? null };
      const records = await table.toArray();
      const known = records.find(sameArticle(label));
      if (known && !known.deletedAt) {
        return;
      }
      if (known) {
        await change(known.id, () => ({ ...content, deletedAt: null }));
        return;
      }
      await table.add(newRecord(content, { now }));
    },

    /** Stops keeping the article as recurring. */
    async remove(label) {
      const records = visibleRecords(await table.toArray());
      await Promise.all(
        records
          .filter(sameArticle(label))
          .map(({ id }) => change(id, () => ({ deletedAt: now() }))),
      );
    },
  };
}
