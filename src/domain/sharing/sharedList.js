import { BACKUP_FORMAT, BACKUP_VERSION } from "../backup/backupFormat.js";

/** Value of the "type" field of a file that holds one shopping list. */
export const SHARED_LIST_TYPE = "shopping-list";

/** Largest shared list accepted on import: 5 MiB (JSN-10). */
export const MAX_SHARED_BYTES = 5 * 1024 * 1024;

/** The tables of a shared list (JSN-30, JSN-31). */
export const SHARED_TABLES = [
  "shoppingList",
  "shoppingItem",
  "store",
  "product",
  "priceRecord",
];

/**
 * Wraps one list, its items and what they refer to in the file envelope. A
 * shared list holds neither profile nor journal (JSN-30); it holds the stores,
 * products and prices it mentions (JSN-31).
 * @param {{listId: string, tables: Record<string, object[]>}} content The list
 *   read from the database, deleted items included so that deletions travel.
 * @param {string} exportedAt When the file is made, ISO 8601.
 * @returns {object} The object to write as JSON.
 */
export function buildSharedList({ listId, tables }, exportedAt) {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    type: SHARED_LIST_TYPE,
    exportedAt,
    listId,
    tables,
  };
}

// The week number of the ISO calendar: the week of the Thursday decides.
function isoWeek(date) {
  const day = (date.getDay() + 6) % 7;
  const thursday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  thursday.setDate(thursday.getDate() - day + 3);
  const first = new Date(thursday.getFullYear(), 0, 4);
  const week =
    1 +
    Math.round(
      ((thursday - first) / 86400000 - 3 + ((first.getDay() + 6) % 7)) / 7,
    );
  return { year: thursday.getFullYear(), week };
}

/**
 * Names the file after the week it is made (JSN-03). The ".txt" ending lets
 * any messaging application accept it.
 * @param {Date} date The day of the export, in local time.
 * @returns {string} For example "courses-2026-S49.json.txt".
 */
export function sharedListFileName(date) {
  const { year, week } = isoWeek(date);
  return `courses-${year}-S${String(week).padStart(2, "0")}.json.txt`;
}
