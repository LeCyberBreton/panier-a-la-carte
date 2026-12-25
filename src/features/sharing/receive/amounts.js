import { choiceOf } from "../../../domain/sharing/planListMerge.js";
import { resolveDuplicate } from "../../../domain/sharing/resolveDuplicate.js";
import { countHides } from "../../shopping/shopUnits.js";
import { isDuplicate, readChoice } from "./receiveFlow.js";

const NOTHING = { mode: "add" };

// Writes the quantity of an item: as in a shop, unless `weighed`.
const writer = (texts, weighed) => (item) => {
  if (item.quantity === null) {
    return "–";
  }
  return weighed ? texts.quantity(item.quantity, item.unit) : texts.item(item);
};

// A change that the count of pieces would hide is written in weights.
const writerOf = (texts, before, after) =>
  writer(texts, countHides(before, after));

const alone = (item, write) =>
  item.quantity === null ? null : { after: write(item) };

// A duplicate: the line held before and after what is chosen (FUS-04).
function duplicateAmounts(line, choice, texts) {
  const mode = readChoice(choice) ?? NOTHING;
  if (mode.mode === "keep") {
    return alone(line.incoming, writer(texts));
  }
  const { host, extra } = resolveDuplicate({
    line,
    choice: mode,
    host: line.local,
    now: "",
    newId: () => "",
  });
  if (extra.length > 0) {
    const write = writer(texts);
    return { before: write(line.local), added: write(extra[0]) };
  }
  const write = writerOf(texts, line.local, host);
  return { before: write(line.local), after: write(host) };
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
  const { local, incoming, merged, effect } = line;
  if (effect === "merged") {
    return null;
  }
  if (isDuplicate(line)) {
    return duplicateAmounts(line, choiceOf(line, choices), texts);
  }
  const after = effect === "kept" ? incoming : (merged ?? incoming);
  const write = local ? writerOf(texts, local, after) : writer(texts);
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
