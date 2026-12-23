import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

/**
 * Records whether an item was bought. The date of its content stays, so that a
 * merge keeps both changes (JSN-22).
 */
const purchaseChange =
  (database, table, now) =>
  (id, { status, replacement = null }) =>
    database.transaction("rw", table, async () => {
      const record = await table.get(id);
      const purchaseUpdatedAt = now();
      await table.put({ ...record, status, replacement, purchaseUpdatedAt });
    });

/**
 * @param {import("dexie").Table} table The store.
 * @param {() => string} now Clock.
 * @param {string} listId The list.
 * @param {{label: string, quantity: number|null, unit: string|null,
 *   aisle?: string|null, storeId?: string|null}} content
 * @returns {Promise<object>} The new item, still to be bought.
 */
async function addItem(table, now, listId, content) {
  const purchase = {
    status: "todo",
    replacement: null,
    priceRecordIds: [],
    contributions: [],
    purchaseUpdatedAt: null,
  };
  const place = { aisle: null, storeId: null };
  const origin = {
    ingredientId: null,
    meals: [],
    fromWeek: false,
    weekQuantity: null,
  };
  const record = newRecord(
    { ...place, ...origin, ...content, listId, ...purchase },
    { now },
  );
  await table.add(record);
  return record;
}

/**
 * Reads and writes the items of the shopping lists.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createShoppingItemRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("shoppingItem");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} The items of a list, oldest first. */
    async ofList(listId) {
      const records = await table.where("listId").equals(listId).toArray();
      return visibleRecords(records);
    },

    /** @returns {Promise<object[]>} The items of every list (PRX-30). */
    all: async () => visibleRecords(await table.toArray()),

    add: (listId, content) => addItem(table, now, listId, content),

    /** Changes what is to be bought, not whether it was (JSN-22). */
    update: (id, content) => change(id, () => content),

    setPurchase: purchaseChange(database, table, now),
    remove,
    restore,
  };
}
