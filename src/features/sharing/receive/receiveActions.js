import { MAX_SHARED_BYTES } from "../../../domain/sharing/sharedList.js";
import { parseSharedList } from "../../../domain/sharing/parseSharedList.js";
import { bytesToListText } from "../codes/listCodes.js";
import { NEW_LIST, previewPlan, startPreview } from "./receiveFlow.js";

const fail = (code) => ({ step: "error", error: { code } });
const newId = () => globalThis.crypto.randomUUID();

/**
 * Reads the text received and gives the state to show next.
 * @param {{readAll: Function}} backup The repository that reads.
 * @param {string} text What was received.
 */
export async function readReceived(backup, text) {
  const parsed = parseSharedList(text);
  if (!parsed.ok) {
    return { step: "error", error: parsed.error };
  }
  try {
    return startPreview(parsed.shared, await backup.readAll(), newId);
  } catch {
    return fail("readFailed");
  }
}

/**
 * Reads a file received, after checking its size before reading it (JSN-10).
 * @param {{readAll: Function}} backup The repository that reads.
 * @param {File} file The file chosen.
 */
export async function readFile(backup, file) {
  if (file.size > MAX_SHARED_BYTES) {
    return fail("tooLarge");
  }
  try {
    return await readReceived(backup, await file.text());
  } catch {
    return fail("readFailed");
  }
}

// Whether a list received was never here, with something in it: adding it then
// touches nothing held.
function isNewHere({ shared, local, targetKey, lines }) {
  return (
    targetKey === NEW_LIST &&
    lines.length > 0 &&
    lines.every(({ effect }) => effect === "new") &&
    !local.shoppingList.some(({ id }) => id === shared.listId)
  );
}

/**
 * Reads a list from the codes shown by another phone. One that is new here
 * changes nothing held: it is added at once, and can be undone (FUS-40).
 * @param {{readAll: Function, apply: Function}} backup The repository.
 * @param {Uint8Array} bytes What the codes hold.
 */
export async function readCodes(backup, bytes) {
  let text;
  try {
    text = await bytesToListText(bytes);
  } catch {
    return fail("codeDamaged");
  }
  const state = await readReceived(backup, text);
  if (state.step !== "preview") {
    return state;
  }
  if (isNewHere(state)) {
    return mergePreview(backup, { ...state, brief: true });
  }
  // A list closed or deleted here: which list receives is to be chosen.
  return { ...state, brief: state.targetKey !== NEW_LIST };
}

/**
 * Applies what is checked, all or nothing (FUS-05).
 * @param {{apply: Function}} backup The repository that writes.
 * @param {object} preview The state of the preview.
 */
export async function mergePreview(backup, preview) {
  const plan = previewPlan(preview, new Date().toISOString(), newId);
  try {
    await backup.apply(plan);
    return {
      step: "done",
      target: plan.target,
      counts: plan.counts,
      brief: preview.brief,
    };
  } catch {
    return fail("applyFailed");
  }
}
