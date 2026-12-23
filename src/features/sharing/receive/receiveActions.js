import { MAX_SHARED_BYTES } from "../../../domain/sharing/sharedList.js";
import { parseSharedList } from "../../../domain/sharing/parseSharedList.js";
import { previewPlan, startPreview } from "./receiveFlow.js";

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

/**
 * Applies what is checked, all or nothing (FUS-05).
 * @param {{apply: Function}} backup The repository that writes.
 * @param {object} preview The state of the preview.
 */
export async function mergePreview(backup, preview) {
  const plan = previewPlan(preview, new Date().toISOString(), newId);
  try {
    await backup.apply(plan);
    return { step: "done", target: plan.target, counts: plan.counts };
  } catch {
    return fail("applyFailed");
  }
}
