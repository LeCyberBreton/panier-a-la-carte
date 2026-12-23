import { MAX_BACKUP_BYTES } from "../../domain/backup/backupFormat.js";
import { parseBackup } from "../../domain/backup/parseBackup.js";

async function checkText(backup, text, dispatch, parse) {
  const parsed = parse(text);
  if (!parsed.ok) {
    dispatch({ type: "failed", error: parsed.error });
    return;
  }
  try {
    const local = await backup.readAll();
    dispatch({ type: "checked", parsed: parsed.backup, local });
  } catch {
    dispatch({ type: "failed", error: { code: "readFailed" } });
  }
}

async function checkFile(backup, file, dispatch, parse) {
  if (file.size > MAX_BACKUP_BYTES) {
    dispatch({ type: "failed", error: { code: "tooLarge" } });
    return;
  }
  let text;
  try {
    text = await file.text();
  } catch {
    dispatch({ type: "failed", error: { code: "readFailed" } });
    return;
  }
  await checkText(backup, text, dispatch, parse);
}

async function change(operation, onDataChanged, dispatch, { type, failure }) {
  try {
    await operation();
    await onDataChanged();
    dispatch({ type });
  } catch {
    dispatch({ type: "failed", error: { code: failure } });
  }
}

/**
 * The steps of an import that need the database, apart from any screen.
 * @param {{readAll: Function, apply: Function, undoLast: Function}} backup
 *   The backup repository.
 * @param {() => Promise<void>} onDataChanged Called after data was changed.
 * @param {(action: object) => void} dispatch Reports each step.
 * @param {(text: string) => object} [parse] Reads a file: a full backup by
 *   default, or the backup of the recipes.
 */
export function createImportActions(
  backup,
  onDataChanged,
  dispatch,
  parse = parseBackup,
) {
  const applied = { type: "applied", failure: "applyFailed" };
  const undone = { type: "undone", failure: "undoFailed" };
  return {
    check: (text) => checkText(backup, text, dispatch, parse),
    checkFile: (file) => checkFile(backup, file, dispatch, parse),
    apply: (plan) =>
      change(() => backup.apply(plan), onDataChanged, dispatch, applied),
    undo: () =>
      change(() => backup.undoLast(), onDataChanged, dispatch, undone),
  };
}
