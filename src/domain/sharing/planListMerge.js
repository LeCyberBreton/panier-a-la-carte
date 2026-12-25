import { mergeRecord } from "../backup/mergeRecord.js";
import { resolveDuplicate } from "./resolveDuplicate.js";

// What is written for a checked line, or nothing for a line left alone.
function itemToWrite(line, targetId) {
  const { effect, incoming, local, merged } = line;
  if (effect === "same") {
    return null;
  }
  if (effect === "kept") {
    // Replacing the version held by the one received (3.5).
    return { ...incoming, listId: local.listId };
  }
  return local ? merged : { ...merged, listId: targetId };
}

// The stores, products and prices that the written items mention.
function mentioned(written, shared, local) {
  const records = {};
  const take = (name, ids) => {
    const held = new Map((local[name] ?? []).map((one) => [one.id, one]));
    for (const record of shared.tables[name]) {
      if (!ids.has(record.id)) {
        continue;
      }
      const current = held.get(record.id);
      const merged = current ? mergeRecord(current, record) : record;
      if (merged !== current) {
        records[name] = [...(records[name] ?? []), merged];
      }
    }
  };
  const priceIds = new Set(written.flatMap((item) => item.priceRecordIds));
  take("priceRecord", priceIds);
  const prices = shared.tables.priceRecord.filter(({ id }) => priceIds.has(id));
  take("product", new Set(prices.map((price) => price.productId)));
  const storeIds = [...written, ...prices].map((one) => one.storeId);
  take("store", new Set(storeIds.filter(Boolean)));
  return records;
}

const newList = (target, now) => ({
  id: target.id,
  name: target.name,
  state: "open",
  createdAt: now,
  updatedAt: now,
  deletedAt: null,
});

const DUPLICATES = ["duplicate", "updated"];

/** What is chosen for a line: "add" unless the units differ (FUS-10). */
export function choiceOf(line, choices) {
  return choices[line.id] ?? { mode: line.compatible ? "add" : "keep" };
}

// What a line writes, as the lines changed by identifier and the lines added.
function writeLine(line, context, written) {
  const { choices, now, newId, target } = context;
  const choice = DUPLICATES.includes(line.effect) && choiceOf(line, choices);
  if (choice && choice.mode === "keep") {
    // Two lines are kept: the received one is added as it is (FUS-10).
    const item = { ...line.incoming, listId: target.id };
    return [{ item, counted: "new" }];
  }
  if (!choice) {
    const item = itemToWrite(line, target.id);
    if (!item) {
      return [];
    }
    written.set(item.id, item);
    return [{ item, counted: line.effect }];
  }
  const host = written.get(line.host.id) ?? line.host;
  const out = resolveDuplicate({ line, choice, host, now, newId });
  written.set(host.id, out.host);
  return [
    { item: out.host, counted: line.effect },
    ...out.extra.map((item) => ({ item, counted: null })),
  ];
}

/**
 * Works out what receiving a list would change, for the lines that are checked
 * only: a line left alone changes nothing, its prices included (FUS-02).
 * @param {{lines: object[], checked: Set<string>, shared: object,
 *   local: Record<string, object[]>,
 *   target: {id: string, name?: string, isNew: boolean}, now: string,
 *   choices?: Record<string, object>, newId?: () => string}} input
 *   The compared lines, the identifiers checked, the file, what is held, the
 *   list that receives, the time, what is chosen for each duplicate, and a
 *   source of identifiers.
 * @returns {{tables: Record<string, {writes: object[], removals: string[]}>,
 *   counts: Record<string, number>, isEmpty: boolean}} The writes to make,
 *   and how many lines of each effect they come from.
 */
export function planListMerge(input) {
  const { lines, checked, shared, local, target, now } = input;
  const context = { choices: {}, newId: () => "", ...input };
  const counts = {};
  const written = new Map();
  const items = new Map();
  const isDuplicate = ({ effect }) => DUPLICATES.includes(effect);
  // The duplicates last: they add to a line once it is up to date.
  const chosen = lines
    .filter(({ id }) => checked.has(id))
    .sort((a, b) => isDuplicate(a) - isDuplicate(b));
  for (const line of chosen) {
    for (const { item, counted } of writeLine(line, context, written)) {
      items.set(item.id, item);
      if (counted) {
        counts[counted] = (counts[counted] ?? 0) + 1;
      }
    }
  }
  const all = [...items.values()];
  const writes = { shoppingItem: all, ...mentioned(all, shared, local) };
  if (target.isNew && all.length > 0) {
    writes.shoppingList = [newList(target, now)];
  }
  const tables = {};
  for (const [name, records] of Object.entries(writes)) {
    if (records.length > 0) {
      tables[name] = { writes: records, removals: [] };
    }
  }
  return { tables, counts, isEmpty: all.length === 0 };
}
