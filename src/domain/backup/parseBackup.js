import {
  BACKUP_TYPE,
  MAX_BACKUP_BYTES,
  OPTIONAL_TABLES,
} from "./backupFormat.js";
import { parseEnvelope } from "./parseEnvelope.js";
import { TABLE_RULES } from "./tableRules.js";

/**
 * Reads the text of a backup. Nothing is trusted: the text is checked before
 * anything is written, and an unreadable file changes no data (JSN-11, JSN-15).
 * @param {string} text The content of a file or pasted text.
 * @returns {{ok: true, backup: {exportedAt: string,
 *   tables: Record<string, object[]>}} | {ok: false,
 *   error: {code: string, detail?: string}}} The data, or why it is refused.
 */
export function parseBackup(text) {
  const result = parseEnvelope(text, {
    type: BACKUP_TYPE,
    maxBytes: MAX_BACKUP_BYTES,
    tableNames: Object.keys(TABLE_RULES),
    optionalTables: OPTIONAL_TABLES,
  });
  if (!result.ok) {
    return result;
  }
  const { file, tables } = result;
  return { ok: true, backup: { exportedAt: file.exportedAt, tables } };
}
