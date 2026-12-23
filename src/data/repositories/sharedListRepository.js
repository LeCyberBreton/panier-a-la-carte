const unique = (values) => [...new Set(values.filter(Boolean))];
const NAMES = [
  "shoppingList",
  "shoppingItem",
  "store",
  "product",
  "priceRecord",
];

// What the items mention: prices, their products, and the stores of both.
async function mentioned(database, items) {
  const get = (name, ids) =>
    database
      .table(name)
      .bulkGet(unique(ids))
      .then((rows) => rows.filter(Boolean));
  const priceRecord = await get(
    "priceRecord",
    items.flatMap((item) => item.priceRecordIds),
  );
  const product = await get(
    "product",
    priceRecord.map((record) => record.productId),
  );
  const storeIds = [...items, ...priceRecord].map((one) => one.storeId);
  return { store: await get("store", storeIds), product, priceRecord };
}

/**
 * Reads what a shared list holds: the list, all its items (removed ones too,
 * so that a removal reaches the other phone), and the stores, products and
 * prices they mention (JSN-30, JSN-31).
 * @param {import("dexie").Dexie} database An open database.
 */
export function createSharedListRepository(database) {
  return {
    /**
     * @param {string} listId The list.
     * @returns {Promise<{listId: string, tables: Record<string, object[]>}|null>}
     *   Null when the list does not exist.
     */
    read: (listId) =>
      database.transaction("r", NAMES, async () => {
        const list = await database.table("shoppingList").get(listId);
        if (!list || list.deletedAt) {
          return null;
        }
        const shoppingItem = await database
          .table("shoppingItem")
          .where("listId")
          .equals(listId)
          .toArray();
        const rest = await mentioned(database, shoppingItem);
        return {
          listId,
          tables: { shoppingList: [list], shoppingItem, ...rest },
        };
      }),
  };
}
