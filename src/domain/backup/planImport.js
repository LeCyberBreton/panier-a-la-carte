import { keepJournalFields } from "./journalFields.js";
import { mergeRecord } from "./mergeRecord.js";
import { PURCHASE_GROUPS } from "./tableRules.js";

/** Counts the effect of writing `record` over `current` (or over nothing). */
function count(summary, record, current) {
  if (record.deletedAt) {
    summary.deleted += current && !current.deletedAt ? 1 : 0;
  } else {
    summary[current ? "changed" : "added"] += 1;
  }
}

function planTableMerge(local, incoming, summary, group) {
  const byId = new Map(local.map((record) => [record.id, record]));
  const writes = [];
  for (const record of incoming) {
    const current = byId.get(record.id);
    const merged = current ? mergeRecord(current, record, group) : record;
    if (merged !== current) {
      writes.push(merged);
      count(summary, merged, current);
    }
  }
  return { writes, removals: [] };
}

function planTableReplace(local, incoming, summary) {
  const byId = new Map(local.map((record) => [record.id, record]));
  const incomingIds = new Set(incoming.map((record) => record.id));
  const same = (record, current) =>
    current &&
    record.updatedAt === current.updatedAt &&
    record.purchaseUpdatedAt === current.purchaseUpdatedAt &&
    record.deletedAt === current.deletedAt;
  const writes = incoming.filter(
    (record) => !same(record, byId.get(record.id)),
  );
  writes.forEach((record) => count(summary, record, byId.get(record.id)));
  const gone = local.filter((record) => !incomingIds.has(record.id));
  summary.removed += gone.filter((record) => !record.deletedAt).length;
  return { writes, removals: gone.map((record) => record.id) };
}

/**
 * Works out what an import would change, without changing anything.
 * @param {Record<string, object[]>} local The records held on the device.
 * @param {Record<string, object[]>} incoming The records read from the file.
 * @param {"merge"|"replace"} mode Merge by identifier, or replace everything.
 * @returns {{tables: Record<string, {writes: object[], removals: string[]}>,
 *   summary: {added: number, changed: number, deleted: number,
 *   removed: number}, isEmpty: boolean}} The writes to make, a summary to
 *   show before they are made, and whether there is nothing to do.
 */
export function planImport(local, incoming, mode) {
  const summary = { added: 0, changed: 0, deleted: 0, removed: 0 };
  const plan = mode === "replace" ? planTableReplace : planTableMerge;
  const tables = {};
  for (const [name, records] of Object.entries(incoming)) {
    const group = PURCHASE_GROUPS[name];
    const table = plan(local[name] ?? [], records, summary, group);
    // A file without the journal does not empty what the people hold for it.
    if (name === "person" && !incoming.journalEntry) {
      table.writes = keepJournalFields(table.writes, local.person ?? []);
    }
    if (table.writes.length > 0 || table.removals.length > 0) {
      tables[name] = table;
    }
  }
  return { tables, summary, isEmpty: Object.keys(tables).length === 0 };
}
