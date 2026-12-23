import { parseEnvelope } from "../backup/parseEnvelope.js";
import {
  MAX_SHARED_BYTES,
  SHARED_LIST_TYPE,
  SHARED_TABLES,
} from "./sharedList.js";

/**
 * Reads the text of a shared list: from a file or pasted text. An unreadable
 * file changes no data (JSN-11, JSN-15).
 * @param {string} text The content of a file or pasted text.
 * @returns {{ok: true, shared: {listId: string, exportedAt: string,
 *   list: object, tables: Record<string, object[]>}} | {ok: false,
 *   error: {code: string, detail?: string}}} The list and what it mentions, or
 *   why it is refused.
 */
export function parseSharedList(text) {
  const result = parseEnvelope(text, {
    type: SHARED_LIST_TYPE,
    maxBytes: MAX_SHARED_BYTES,
    tableNames: SHARED_TABLES,
  });
  if (!result.ok) {
    return result;
  }
  const { file, tables } = result;
  if (typeof file.listId !== "string" || file.listId === "") {
    return { ok: false, error: { code: "invalidStructure", detail: "listId" } };
  }
  if (tables.shoppingList.length !== 1) {
    return {
      ok: false,
      error: { code: "invalidStructure", detail: "tables.shoppingList" },
    };
  }
  const [list] = tables.shoppingList;
  return {
    ok: true,
    shared: { listId: file.listId, exportedAt: file.exportedAt, list, tables },
  };
}
