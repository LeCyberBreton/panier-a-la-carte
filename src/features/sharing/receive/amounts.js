import { choiceOf } from "../../../domain/sharing/planListMerge.js";
import { resolveDuplicate } from "../../../domain/sharing/resolveDuplicate.js";
import { isDuplicate, readChoice } from "./receiveFlow.js";

const NOTHING = { mode: "add" };

function writer(texts) {
  return (item) =>
    item.quantity === null ? "–" : texts.quantity(item.quantity, item.unit);
}

const alone = (item, write) =>
  item.quantity === null ? null : { after: write(item) };

// A duplicate: the line held before and after what is chosen (FUS-04).
function duplicateAmounts(line, choice, write) {
  const mode = readChoice(choice) ?? NOTHING;
  if (mode.mode === "keep") {
    return alone(line.incoming, write);
  }
  const { host, extra } = resolveDuplicate({
    line,
    choice: mode,
    host: line.local,
    now: "",
    newId: () => "",
  });
  const before = write(line.local);
  return extra.length > 0
    ? { before, added: write(extra[0]) }
    : { before, after: write(host) };
}

/**
 * The quantity of a received line before and after (FUS-04).
 * @param {object} line The line compared.
 * @param {object} choices What is chosen for each duplicate.
 * @param {object} texts The texts for amounts.
 * @returns {{before?: string, after?: string, added?: string}|null} The
 *   texts: before and after, or before and what is bought besides, or after
 *   alone when nothing changes; null when there is none to show.
 */
export function amountsOf(line, choices, texts) {
  const write = writer(texts);
  const { local, incoming, merged, effect } = line;
  if (effect === "merged") {
    return null;
  }
  if (isDuplicate(line)) {
    return duplicateAmounts(line, choiceOf(line, choices), write);
  }
  const after = effect === "kept" ? incoming : (merged ?? incoming);
  if (!local || effect === "same" || write(local) === write(after)) {
    return alone(after, write);
  }
  return { before: write(local), after: write(after) };
}

/**
 * The same as amountsOf in one short text, such as "1 l → 2 l".
 * @param {object} line The line compared.
 * @param {object} choices What is chosen for each duplicate.
 * @param {object} texts The texts for amounts.
 * @returns {string|null} The text, or null when there is none to show.
 */
export function amounts(line, choices, texts) {
  const found = amountsOf(line, choices, texts);
  if (!found) {
    return null;
  }
  const { before, after, added } = found;
  if (added) {
    return `${before} + ${added}`;
  }
  return before ? `${before} → ${after}` : after;
}
