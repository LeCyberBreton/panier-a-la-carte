import { changeRecord } from "../records.js";

const byCreation = (a, b) =>
  a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

/**
 * Keeps the records that are not deleted, oldest first.
 * @param {object[]} records Records of a table.
 * @returns {object[]} What the user sees.
 */
export function visibleRecords(records) {
  return records.filter((record) => !record.deletedAt).sort(byCreation);
}

/**
 * Changes that start from what is saved are given as a function of it, so
 * that none made just before is lost.
 * @param {object|((saved: object) => object)} changes The changes.
 * @param {object} saved What is saved.
 * @returns {object} The fields to change.
 */
export const changesFrom = (changes, saved) =>
  typeof changes === "function" ? changes(saved) : changes;

/**
 * The changes every store of user records offers. A removed record stays
 * stored, so that a merge knows it was deleted.
 * @param {import("dexie").Dexie} database An open database.
 * @param {import("dexie").Table} table The store.
 * @param {() => string} now Clock.
 */
export function recordChanges(database, table, now) {
  const change = (id, changes) =>
    database.transaction("rw", table, async () => {
      const record = await table.get(id);
      await table.put(changeRecord(record, changes(record), now));
    });

  return {
    change,
    remove: (id) => change(id, () => ({ deletedAt: now() })),
    /** Undoes a removal (UX-02). */
    restore: (id) => change(id, () => ({ deletedAt: null })),
  };
}
