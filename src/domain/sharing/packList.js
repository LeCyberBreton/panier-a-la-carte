import { MAX_SHARED_BYTES } from "./sharedList.js";
import { createRestorer, createShortener } from "./packTokens.js";

// Every value of one field together: they look alike, so they compress well.
// A field with the same value everywhere is written once.
function packTable(records, shorten) {
  const fields = [...new Set(records.flatMap(Object.keys))];
  const columns = fields.map((field) => {
    const values = records.map((record) => record[field]);
    const written = JSON.stringify(values[0]);
    const same = values.every((value) => JSON.stringify(value) === written);
    return [field, shorten(same ? values.slice(0, 1) : values)];
  });
  return { count: records.length, columns };
}

function unpackTable({ count, columns }, restore) {
  const read = columns.map(([field, values]) => [field, restore(values)]);
  return Array.from({ length: count }, (_, index) =>
    Object.fromEntries(
      read
        .map(([field, values]) => [
          field,
          values.length === 1 ? values[0] : values[index],
        ])
        .filter(([, value]) => value !== undefined),
    ),
  );
}

/**
 * Rewrites a shared list in a form that takes little room once compressed,
 * for the codes shown on the screen (3.5). Nothing is left out.
 * @param {object} file What buildSharedList made.
 * @returns {{ids: string[], text: string}} The identifiers, which do not
 *   compress, and all the rest.
 */
export function packList(file) {
  const { tables, ...head } = file;
  const { ids, shorten } = createShortener();
  const packed = [
    shorten(head),
    Object.entries(tables)
      .filter(([, records]) => records.length > 0)
      .map(([name, records]) => [name, packTable(records, shorten)]),
  ];
  return { ids, text: JSON.stringify(packed) };
}

// The least room a table takes once put back. A field written once is repeated
// for each record: a few bytes could otherwise ask for a text without end.
function sizeOf({ count, columns }) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Damaged table");
  }
  const perRecord = columns.reduce((sum, [field, values]) => {
    const repeated = values.length === 1 ? JSON.stringify(values[0]).length : 0;
    return sum + field.length + repeated;
  }, 2);
  return count * perRecord;
}

/**
 * Puts back what packList rewrote. The result is not trusted: it is checked
 * like a file by parseSharedList.
 * @param {{ids: string[], text: string}} packed What packList made.
 * @returns {string} The text of the file. It throws when it cannot be read.
 */
export function unpackList({ ids, text }) {
  const [head, tables] = JSON.parse(text);
  const restore = createRestorer(ids);
  const file = restore(head);
  const size = tables.reduce((sum, [, table]) => sum + sizeOf(table), 0);
  if (size > MAX_SHARED_BYTES) {
    throw new Error("Too large");
  }
  const read = tables.map(([name, table]) => [
    name,
    unpackTable(table, restore),
  ]);
  return JSON.stringify({ ...file, tables: Object.fromEntries(read) });
}
