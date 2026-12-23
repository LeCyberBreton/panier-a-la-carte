import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

// The lists, one of them, and the one made from a week.
function listReads(table) {
  return {
    /** @returns {Promise<object[]>} The lists, oldest first. */
    async all() {
      return visibleRecords(await table.toArray());
    },

    /** @returns {Promise<object|null>} The list, unless unknown or deleted. */
    async get(id) {
      const record = await table.get(id);
      return record && !record.deletedAt ? record : null;
    },

    /** @returns {Promise<object|null>} The list made from a week, if any. */
    async ofWeek(weekId) {
      const lists = visibleRecords(await table.toArray());
      return lists.find((list) => list.weekId === weekId) ?? null;
    },
  };
}

/**
 * Reads and writes the shopping lists (CRS-09). The items of a removed list
 * stay as they are, so that restoring the list brings them back.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createShoppingListRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("shoppingList");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    ...listReads(table),

    /**
     * @param {string} name The name of the list.
     * @param {string|null} [weekId] The week of menus it comes from (MEN-30).
     * @param {{mealsFrom?: string|null, atHome?: object[]}} [origin] The first
     *   day whose meals it counts, and the foods left out as always at home.
     * @returns {Promise<object>} The new list.
     */
    async create(name, weekId = null, origin = {}) {
      const record = newRecord(
        { name, state: "open", weekId, mealsFrom: null, atHome: [], ...origin },
        { now },
      );
      await table.add(record);
      return record;
    },

    rename: (id, name) => change(id, () => ({ name })),
    /** Replaces the foods left out as always at home (CRS-03). */
    setAtHome: (id, atHome) => change(id, () => ({ atHome })),
    /** Keeps the list for consultation, without changes (CRS-50). */
    close: (id) => change(id, () => ({ state: "closed" })),
    /** Puts a closed list back among those in progress. */
    reopen: (id) => change(id, () => ({ state: "open" })),
    remove,
    restore,
  };
}
