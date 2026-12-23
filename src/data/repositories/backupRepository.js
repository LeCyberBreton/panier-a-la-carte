import { exportedTableNames } from "../db/schema.js";
import { currentTime, newRecord } from "../records.js";

// There is a single undo record: the last import is the only one that can be undone.
const UNDO_ID = "last";

/** Notes how to put back what a table held before an import. */
async function remember(table, { writes, removals }) {
  const ids = [...new Set([...writes.map((record) => record.id), ...removals])];
  const before = await table.bulkGet(ids);
  return {
    restore: before.filter(Boolean),
    remove: ids.filter((id, index) => !before[index]),
  };
}

async function writeChanges(database, plan, now) {
  const log = {};
  for (const [name, changes] of Object.entries(plan.tables)) {
    const table = database.table(name);
    log[name] = await remember(table, changes);
    await table.bulkDelete(changes.removals);
    await table.bulkPut(changes.writes);
  }
  await database
    .table("undo")
    .put(newRecord({ tables: log }, { id: UNDO_ID, now }));
}

async function restoreChanges(database) {
  const undo = database.table("undo");
  const snapshot = await undo.get(UNDO_ID);
  if (!snapshot) {
    return false;
  }
  for (const [name, { restore, remove }] of Object.entries(snapshot.tables)) {
    await database.table(name).bulkDelete(remove);
    await database.table(name).bulkPut(restore);
  }
  await undo.delete(UNDO_ID);
  return true;
}

/**
 * Reads, imports and undoes backups. Every change is made in one transaction:
 * either all of it is written or none of it (NF-31).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createBackupRepository(database, { now = currentTime } = {}) {
  const exported = exportedTableNames().map((name) => database.table(name));
  const tables = [...exported, database.table("undo")];

  return {
    /** @returns {Promise<Record<string, object[]>>} Every record, deleted ones too. */
    async readAll() {
      const entries = await Promise.all(
        exported.map(async (table) => [table.name, await table.toArray()]),
      );
      return Object.fromEntries(entries);
    },

    /**
     * Writes a plan made by planImport, and keeps what is needed to undo it.
     * @param {{tables: Record<string, {writes: object[], removals: string[]}>}} plan
     */
    async apply(plan) {
      await database.transaction("rw", tables, () =>
        writeChanges(database, plan, now),
      );
    },

    /** @returns {Promise<boolean>} Whether an import can be undone. */
    async canUndo() {
      return Boolean(await database.table("undo").get(UNDO_ID));
    },

    /**
     * Puts back what the last import changed.
     * @returns {Promise<boolean>} False when there was nothing to undo.
     */
    undoLast() {
      return database.transaction("rw", tables, () => restoreChanges(database));
    },
  };
}
