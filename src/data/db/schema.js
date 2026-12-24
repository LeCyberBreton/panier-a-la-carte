import { noCriteria } from "../../domain/household/criteria.js";

/** Prefix of every cache, database and key of the application (STO-10). */
export const STORAGE_PREFIX = "pac-";

/**
 * Every version of the database, oldest first. Never edit a version that has
 * been released: add a new one, with an upgrade function when data must move.
 * A version lists only the stores it adds or changes. Stores list the indexed
 * fields; `id` is always the primary key.
 */
export const SCHEMA_VERSIONS = [
  { version: 1, stores: { settings: "id" } },
  // What the last import changed, kept so that it can be undone (JSN-25).
  { version: 2, stores: { undo: "id" } },
  // The guided tours that were seen or refused (VIS-09).
  { version: 3, stores: { tours: "id" } },
  // Shopping lists and their items (CRS-09).
  { version: 4, stores: { shoppingList: "id", shoppingItem: "id, listId" } },
  // Stores, and the aisle chosen for a label in each of them (CRS-20, CRS-22).
  {
    version: 5,
    stores: { store: "id", aisleMemory: "id, label" },
    // Items get their place; their dates do not change, nothing was edited.
    upgrade: (transaction) =>
      transaction
        .table("shoppingItem")
        .toCollection()
        .modify((item) => {
          item.aisle ??= null;
          item.storeId ??= null;
        }),
  },
  // What replaced an item that was not bought as written (CRS-36).
  {
    version: 6,
    stores: {},
    upgrade: (transaction) =>
      transaction
        .table("shoppingItem")
        .toCollection()
        .modify((item) => {
          item.replacement ??= null;
        }),
  },
  // Products, the prices noted for them, and their link to items (REF-13).
  {
    version: 7,
    stores: { product: "id", priceRecord: "id" },
    upgrade: async (transaction) => {
      await transaction
        .table("shoppingItem")
        .toCollection()
        .modify((item) => {
          item.priceRecordIds ??= [];
        });
      await transaction
        .table("settings")
        .toCollection()
        .modify((settings) => {
          settings.priceThreshold ??= 1;
        });
    },
  },
  // What received lines added to an item, to be counted once (FUS-11).
  {
    version: 8,
    stores: {},
    upgrade: (transaction) =>
      transaction
        .table("shoppingItem")
        .toCollection()
        .modify((item) => {
          item.contributions ??= [];
        }),
  },
  // Articles kept to be added to a list in one tap (CRS-07).
  { version: 9, stores: { recurringItem: "id" } },
  // The user's own ingredients, and corrections of the catalogue's (CAT-03).
  { version: 10, stores: { customIngredient: "id, baseId" } },
  // The user's own replacements of one ingredient by another (SUB-04).
  { version: 11, stores: { customSubstitution: "id, fromId" } },
  // Recipes, and the unsaved form of a recipe being typed (REC-01, REC-02).
  { version: 12, stores: { recipe: "id", recipeDraft: "id" } },
  // The people of the household and their guests (FOY-01).
  { version: 13, stores: { person: "id" } },
  // What each person takes or avoids (FOY-10 to FOY-17): nothing declared.
  {
    version: 14,
    stores: {},
    upgrade: (transaction) =>
      transaction
        .table("person")
        .toCollection()
        .modify((person) => {
          Object.entries(noCriteria()).forEach(([key, value]) => {
            person[key] ??= value;
          });
        }),
  },
  // The weeks of menus, found by their Monday (2.2).
  { version: 15, stores: { week: "id, startDate" } },
  // The checkouts: what was paid for the items taken in a store (2.4).
  { version: 16, stores: { checkout: "id, listId" } },
  // The journal of symptoms, found by their moment (2.9).
  { version: 17, stores: { journalEntry: "id, at" } },
  // When the items of a trip were ticked, and the last trips of each store,
  // from which its aisle order is learned (CRS-26).
  {
    version: 18,
    stores: { tick: "id", storePath: "id" },
    upgrade: (transaction) =>
      transaction
        .table("store")
        .toCollection()
        .modify((store) => {
          store.orderBy ??= null;
        }),
  },
];

/** Stores that belong to the application and never leave the device. */
export const INTERNAL_TABLES = [
  "undo",
  "tours",
  "recipeDraft",
  "tick",
  "storePath",
];

/**
 * The stores whose records go into a backup: all of them but the internal ones.
 * @returns {string[]} Store names.
 */
export function exportedTableNames() {
  const names = SCHEMA_VERSIONS.flatMap(({ stores }) => Object.keys(stores));
  return [...new Set(names)].filter((name) => !INTERNAL_TABLES.includes(name));
}

/**
 * Names the database after the build mode, so that the development, preproduction
 * and production environments never share a name (DAT-07).
 * @param {string} mode Build mode: development, preproduction, production...
 * @returns {string} The database name.
 */
export function databaseName(mode) {
  return `${STORAGE_PREFIX}${mode}`;
}
