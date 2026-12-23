import { currentTime } from "../records.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";
import { createShoppingListRepository } from "./shoppingListRepository.js";

/**
 * Ends the reception of a drive order (CRS-43): the list is closed and what is
 * missing starts a new one, all at once or not at all.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createReceptionRepository(
  database,
  { now = currentTime } = {},
) {
  const lists = createShoppingListRepository(database, { now });
  const items = createShoppingItemRepository(database, { now });
  const tables = ["shoppingList", "shoppingItem"];

  return {
    /**
     * @param {string} listId The list received.
     * @param {string} name Name of the list of what is missing.
     * @param {object[]} missing Content of each missing item.
     * @returns {Promise<object|null>} The new list, null when nothing is
     *   missing.
     */
    finish: (listId, name, missing) =>
      database.transaction("rw", tables, async () => {
        await lists.close(listId);
        if (missing.length === 0) {
          return null;
        }
        const list = await lists.create(name);
        for (const content of missing) {
          await items.add(list.id, content);
        }
        return list;
      }),

    /** Undoes `finish`: the list is open again, the new one removed. */
    undoFinish: (listId, createdId) =>
      database.transaction("rw", tables, async () => {
        await lists.reopen(listId);
        if (createdId) {
          await lists.remove(createdId);
        }
      }),
  };
}
