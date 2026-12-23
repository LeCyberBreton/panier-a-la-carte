import { BACKUP_FORMAT, BACKUP_VERSION } from "./backupFormat.js";
import { TABLE_DEFAULTS, TABLE_RULES } from "./tableRules.js";

// Some editors start a text file with this invisible mark.
const BOM = String.fromCharCode(0xfeff);
const isObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isDate = (value) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
const invalid = (detail) => ({ code: "invalidStructure", detail });

/** Checks one record, and returns a copy that keeps only the known fields. */
function readRecord(raw, rules, path, defaults) {
  if (!isObject(raw)) {
    return { error: invalid(path) };
  }
  const record = {};
  const checks = {
    id: (value) => typeof value === "string" && value !== "",
    createdAt: isDate,
    updatedAt: isDate,
    deletedAt: (value) => value === null || isDate(value),
    ...rules,
  };
  for (const [field, isValid] of Object.entries(checks)) {
    const value = raw[field] === undefined ? defaults[field] : raw[field];
    if (!isValid(value)) {
      return { error: invalid(`${path}.${field}`) };
    }
    record[field] = value;
  }
  return { record };
}

function readTable(raw, rules, name) {
  if (!Array.isArray(raw)) {
    return { error: invalid(`tables.${name}`) };
  }
  const ids = new Set();
  const records = [];
  for (const [index, item] of raw.entries()) {
    const path = `tables.${name}[${index}]`;
    const defaults = TABLE_DEFAULTS[name] ?? {};
    const { record, error } = readRecord(item, rules, path, defaults);
    if (error || ids.has(record.id)) {
      return { error: error ?? invalid(`${path}.id`) };
    }
    ids.add(record.id);
    records.push(record);
  }
  return { records };
}

function readHeader(file, type) {
  if (!isObject(file) || file.format !== BACKUP_FORMAT) {
    return { code: "wrongFormat" };
  }
  if (file.type !== type) {
    return { code: "wrongType", detail: String(file.type) };
  }
  if (!Number.isInteger(file.version) || file.version < 1) {
    return invalid("version");
  }
  if (file.version > BACKUP_VERSION) {
    return { code: "newerVersion" };
  }
  return isDate(file.exportedAt) ? null : invalid("exportedAt");
}

/**
 * Reads the text of a file made by this application. Nothing is trusted: the
 * text is checked before anything is written (JSN-11, JSN-15), and only the
 * tables asked for are read (JSN-13).
 * @param {string} text The content of a file or pasted text.
 * @param {{type: string, maxBytes: number, tableNames: string[],
 *   optionalTables?: string[]}} kind The type of file expected, its size limit
 *   (JSN-10), the tables it holds, and those a file may leave out: a table
 *   left out is not read, so that importing the file leaves it as it is.
 * @returns {{ok: true, file: object, tables: Record<string, object[]>} |
 *   {ok: false, error: {code: string, detail?: string}}} The data, or why it
 *   is refused.
 */
export function parseEnvelope(
  text,
  { type, maxBytes, tableNames, optionalTables = [] },
) {
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { ok: false, error: { code: "tooLarge" } };
  }
  let file;
  try {
    file = JSON.parse(text.startsWith(BOM) ? text.slice(1) : text);
  } catch {
    return { ok: false, error: { code: "notJson" } };
  }
  const problem = readHeader(file, type);
  if (problem) {
    return { ok: false, error: problem };
  }
  const tables = {};
  for (const name of tableNames) {
    if (optionalTables.includes(name) && !file.tables?.[name]) {
      continue;
    }
    const { records, error } = readTable(
      file.tables?.[name] ?? [],
      TABLE_RULES[name],
      name,
    );
    if (error) {
      return { ok: false, error };
    }
    tables[name] = records;
  }
  return { ok: true, file, tables };
}
