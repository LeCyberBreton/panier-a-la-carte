import {
  RECIPE_RULES,
  invalidRecipeField,
} from "../../domain/recipes/recipeRules.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

function check(fields) {
  const wrong = invalidRecipeField(fields);
  if (wrong) {
    throw new TypeError(`Not a recipe: ${wrong}`);
  }
}

// The unsaved form of each recipe being typed: "new", or the recipe's id.
function draftsOf(database, now) {
  const drafts = database.table("recipeDraft");
  return {
    /** @returns {Promise<object|null>} The form left unsaved, if any. */
    getDraft: async (key) => (await drafts.get(key))?.form ?? null,
    /** Keeps the form as it is, to find it again (REC-02). */
    saveDraft: (key, form) => drafts.put({ id: key, form, updatedAt: now() }),
    /** Forgets the form once saved or given up. */
    clearDraft: (key) => drafts.delete(key),
  };
}

// The fields of a stored recipe, without those every record carries.
const fieldsOf = (record) =>
  Object.fromEntries(Object.keys(RECIPE_RULES).map((n) => [n, record[n]]));

/**
 * Reads and writes the recipes (2.7). A removed recipe stays stored, so that
 * a merge knows it was deleted; its draft is internal and never exported.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createRecipeRepository(database, { now = currentTime } = {}) {
  const table = database.table("recipe");
  const { change, remove, restore } = recordChanges(database, table, now);
  // Checks the recipe as it would be after the change, then makes it.
  const checked = (id, changes) =>
    change(id, (record) => {
      check({ ...record, ...changes });
      return changes;
    });
  const create = async (fields) => {
    check(fields);
    const record = newRecord(fields, { now });
    await table.add(record);
    return record;
  };

  return {
    /** @returns {Promise<object[]>} The recipes that are not deleted. */
    all: async () => visibleRecords(await table.toArray()),
    /** @returns {Promise<object|null>} A recipe, unless it was deleted. */
    get: async (id) => {
      const record = await table.get(id);
      return record && !record.deletedAt ? record : null;
    },
    create,
    /** Replaces the fields of a recipe (REC-03). */
    update: checked,
    /** Copies a recipe under another title; the copy is independent (REC-03). */
    duplicate: async (id, title) =>
      create({ ...fieldsOf(await table.get(id)), title }),
    /** Suspends or reactivates a recipe, without changing anything else. */
    setState: (id, state) => checked(id, { state }),
    remove,
    restore,
    ...draftsOf(database, now),
  };
}
