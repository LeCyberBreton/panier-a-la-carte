import { compareLines } from "../../../domain/sharing/lines.js";
import {
  choiceOf,
  planListMerge,
} from "../../../domain/sharing/planListMerge.js";
import {
  parseQuantity,
  toBaseQuantity,
} from "../../../domain/shopping/quantity.js";

/** The value of the choice "a new list" among the lists that can receive. */
export const NEW_LIST = "new";

/** The lines that put a received line with one held (FUS-10 to FUS-17). */
export const isDuplicate = ({ effect }) =>
  effect === "duplicate" || effect === "updated";

/**
 * The lists that can receive what is sent: those in progress (3.5).
 * @param {Record<string, object[]>} local Every record held.
 * @returns {object[]} The open lists.
 */
export function openLists(local) {
  return local.shoppingList.filter(
    (list) => !list.deletedAt && list.state === "open",
  );
}

// Where a received line may be a duplicate: the lines of the list that receives.
function candidatesOf(local, targetKey) {
  return targetKey === NEW_LIST
    ? []
    : local.shoppingItem.filter(
        (item) => item.listId === targetKey && !item.deletedAt,
      );
}

function compare(shared, local, targetKey) {
  const candidates = candidatesOf(local, targetKey);
  const lines = compareLines(
    local.shoppingItem,
    shared.tables.shoppingItem,
    candidates,
  );
  return {
    lines,
    checked: new Set(lines.filter((line) => line.checked).map(({ id }) => id)),
    choices: {},
  };
}

/**
 * Starts from the file read and the data held. The list the file comes from is
 * proposed first when it is in progress here, so that a list sent back and forth
 * stays one list.
 * @param {object} shared What parseSharedList read.
 * @param {Record<string, object[]>} local Every record held.
 * @param {() => string} newId Gives an identifier.
 */
export function startPreview(shared, local, newId) {
  const known = local.shoppingList.some((list) => list.id === shared.listId);
  const own = openLists(local).find((list) => list.id === shared.listId);
  const targetKey = own ? own.id : NEW_LIST;
  return {
    step: "preview",
    shared,
    local,
    targetKey,
    ...compare(shared, local, targetKey),
    // A list that is new keeps the identifier it had where it was made.
    newListId: known ? newId() : shared.listId,
  };
}

/**
 * The preview for another list that receives: the duplicates are not the same.
 * @param {object} preview The state of the preview.
 * @param {string} targetKey The list chosen, or NEW_LIST.
 */
export function withTarget(preview, targetKey) {
  const { shared, local } = preview;
  return { ...preview, targetKey, ...compare(shared, local, targetKey) };
}

/** @returns {{id: string, name?: string, isNew: boolean}} The list that receives. */
function targetOf({ targetKey, newListId, shared }) {
  return targetKey === NEW_LIST
    ? { id: newListId, name: shared.list.name, isNew: true }
    : { id: targetKey, isNew: false };
}

/**
 * Reads what the user chose for a duplicate: a quantity typed is turned into
 * the base unit.
 * @param {{mode: string, text?: string, unit?: string}} choice As chosen.
 * @returns {{mode: string, quantity?: number, unit?: string}|null} Null when
 *   the quantity typed is not a number.
 */
export function readChoice(choice) {
  if (choice.mode !== "set") {
    return { mode: choice.mode };
  }
  const value = parseQuantity(choice.text ?? "");
  return value === null
    ? null
    : { mode: "set", ...toBaseQuantity(value, choice.unit) };
}

/**
 * What the merge would do with the lines checked now.
 * @param {object} preview The state of the preview.
 * @param {string} now The time, ISO 8601.
 * @param {() => string} [newId] Gives an identifier.
 */
export function previewPlan(preview, now, newId) {
  const { lines, checked, shared, local } = preview;
  const target = targetOf(preview);
  const read = {};
  let invalid = false;
  for (const line of lines.filter(
    (one) => checked.has(one.id) && isDuplicate(one),
  )) {
    const choice = readChoice(choiceOf(line, preview.choices));
    invalid ||= choice === null;
    read[line.id] = choice ?? { mode: "set" };
  }
  const plan = planListMerge({
    lines,
    checked,
    shared,
    local,
    target,
    now,
    choices: read,
    newId,
  });
  return { target, invalid, ...plan };
}
