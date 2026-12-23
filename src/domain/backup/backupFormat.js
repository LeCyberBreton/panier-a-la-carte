import { withoutJournalFields } from "./journalFields.js";

/** Value of the "format" field. It stays the same if the application is renamed. */
export const BACKUP_FORMAT = "fodmap-app";

/** Value of the "type" field of a file that holds all the data. */
export const BACKUP_TYPE = "backup";

/**
 * Version of the file layout. Raise it only when the exported data changes
 * shape, and teach parseBackup how to read the previous one.
 */
export const BACKUP_VERSION = 1;

/**
 * The tables a backup may leave out, because the user chose not to keep them
 * in the file: the journal, which holds health data (J3). A file without one
 * leaves it as it is on the device, even when everything else is replaced.
 */
export const OPTIONAL_TABLES = ["journalEntry"];

/**
 * The tables to write in a backup: all of them, or all but the journal when
 * the user left it out (J3), with the journal data of the people left out too.
 * @param {Record<string, object[]>} tables Every table of the device.
 * @param {boolean} withJournal Whether the journal goes in the file.
 */
export function backupTables(tables, withJournal) {
  if (withJournal) {
    return tables;
  }
  const kept = Object.fromEntries(
    Object.entries(tables).filter(([name]) => !OPTIONAL_TABLES.includes(name)),
  );
  return kept.person
    ? { ...kept, person: withoutJournalFields(kept.person) }
    : kept;
}

/** Largest backup file or text accepted on import: 20 MiB (JSN-10). */
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/**
 * Wraps the data of every table in the file envelope.
 * @param {Record<string, object[]>} tables Records, by table name.
 * @param {string} exportedAt When the file is made, ISO 8601.
 * @returns {object} The object to write as JSON.
 */
export function buildBackup(tables, exportedAt) {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    type: BACKUP_TYPE,
    exportedAt,
    tables,
  };
}

/**
 * Names the file after the day it is made (JSN-03). The ".txt" ending lets any
 * messaging or storage application accept it.
 * @param {Date} date The day of the backup, in local time.
 * @returns {string} For example "sauvegarde-2026-12-04.json.txt".
 */
export function backupFileName(date) {
  const two = (number) => String(number).padStart(2, "0");
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return `sauvegarde-${day}.json.txt`;
}
