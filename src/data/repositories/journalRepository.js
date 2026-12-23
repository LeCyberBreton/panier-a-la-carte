import { cleanMeals } from "../../domain/journal/meals.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

// Only the fields of an entry are kept; a note is kept as typed, trimmed.
const contentOf = ({
  personId,
  at,
  pain,
  bloating,
  gas,
  custom = {},
  meals = [],
  bristol,
  note,
}) => ({
  personId,
  at,
  pain,
  bloating,
  gas,
  custom,
  meals: cleanMeals(meals),
  bristol,
  note: note.trim(),
});

// An entry deleted for good keeps its identifier and its day, and nothing of
// what was noted: no score, meal or note (JRN-24).
const emptied = (entry, time) => ({
  ...entry,
  ...contentOf({
    personId: entry.personId,
    at: `${entry.at.slice(0, 10)}T00:00`,
    pain: null,
    bloating: null,
    gas: null,
    bristol: null,
    note: "",
  }),
  updatedAt: time,
  deletedAt: entry.deletedAt ?? time,
});

// Empties every entry, the ones deleted before too, and marks it deleted, so
// that restoring an older file does not bring it back (JRN-24).
const removeAll = (database, table, now) =>
  database.transaction("rw", table, async () => {
    const time = now();
    const all = await table.toArray();
    await table.bulkPut(all.map((entry) => emptied(entry, time)));
  });

/**
 * Reads and writes the journal of symptoms (2.9). It stays on the device and
 * never goes into a shared list or recipe (JRN-22).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createJournalRepository(database, { now = currentTime } = {}) {
  const table = database.table("journalEntry");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} Every entry, oldest made first. */
    async all() {
      return visibleRecords(await table.toArray());
    },

    /** @returns {Promise<object|null>} One entry, unless removed. */
    async get(id) {
      const record = await table.get(id);
      return record && !record.deletedAt ? record : null;
    },

    /** @returns {Promise<object>} The entry kept. */
    async add(entry) {
      const record = newRecord(contentOf(entry), { now });
      await table.add(record);
      return record;
    },

    /** Changes an entry (JRN-06). */
    update: (id, entry) => change(id, () => contentOf(entry)),

    /** Deletes the whole journal for good (JRN-24). */
    removeAll: () => removeAll(database, table, now),

    remove,
    restore,
  };
}
