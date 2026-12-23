import { choiceOf } from "../../../domain/sharing/planListMerge.js";
import { resolveDuplicate } from "../../../domain/sharing/resolveDuplicate.js";
import { isDuplicate, readChoice } from "./receiveFlow.js";

const NOTHING = { mode: "add" };

function writer(texts) {
  return (item) =>
    item.quantity === null ? "–" : texts.quantity(item.quantity, item.unit);
}

// A duplicate: the line held before and after what is chosen (FUS-04).
function duplicateAmounts(line, choice, write) {
  const mode = readChoice(choice) ?? NOTHING;
  if (mode.mode === "keep") {
    return line.incoming.quantity === null ? null : write(line.incoming);
  }
  const { host, extra } = resolveDuplicate({
    line,
    choice: mode,
    host: line.local,
    now: "",
    newId: () => "",
  });
  if (extra.length > 0) {
    return `${write(line.local)} + ${write(extra[0])}`;
  }
  return `${write(line.local)} → ${write(host)}`;
}

/**
 * The quantity of a received line before and after (FUS-04).
 * @param {object} line The line compared.
 * @param {object} choices What is chosen for each duplicate.
 * @param {object} texts The texts for amounts.
 * @returns {string|null} The text, or null when there is none to show.
 */
export function amounts(line, choices, texts) {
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
    return after.quantity === null ? null : write(after);
  }
  return `${write(local)} → ${write(after)}`;
}
