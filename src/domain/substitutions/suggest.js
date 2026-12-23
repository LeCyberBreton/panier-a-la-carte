import { computeVerdict } from "../verdict/verdict.js";
import { replacementQuantity } from "./convert.js";
import { replacementsOf } from "./resolve.js";

// The ingredients that stop the portion from being compatible: those that go
// over a limit, or, when nothing is over, those whose content is unknown.
function culpritIds(result) {
  const groups = Object.values(result.groups);
  const over = groups.filter((group) => group.exceeded);
  const found = over.length
    ? over.flatMap((group) => group.contributions)
    : groups.flatMap((group) => group.unknown);
  return new Set(found.map(({ id }) => id));
}

function optionsFor(line, { lines, entries, substitutions, ...rule }) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const options = [];
  for (const substitution of replacementsOf(substitutions, line.entry.id)) {
    const entry = byId.get(substitution.to);
    const quantity =
      entry &&
      replacementQuantity(line.entry, line.quantity, entry, substitution.ratio);
    if (!quantity) {
      continue;
    }
    const changed = lines.map((l) => (l === line ? { entry, quantity } : l));
    // Only a replacement that makes the whole portion compatible is offered
    // (SUB-03): it must not move the problem to another sub-group.
    if (computeVerdict({ lines: changed, ...rule }).verdict === "compatible") {
      options.push({ substitution, entry, quantity });
    }
  }
  return options;
}

/**
 * Finds, for the ingredients that stop a portion from being compatible, the
 * replacements that make it compatible for the person (SUB-03). Each one is
 * tried in the portion with its converted quantity, so a replacement that is
 * itself rich in a limited sub-group, or whose content is unknown, is not
 * offered.
 * @param {{lines: {key: number, entry: object, quantity: number}[],
 *   statuses: object, moderateFactor?: number, entries: object[],
 *   substitutions: object[]}} input The portion, what the person copes with,
 *   every ingredient and the resolved substitutions.
 * @returns {{key: number, options: {substitution: object, entry: object,
 *   quantity: number}[]}[]} The lines that have at least one replacement.
 */
export function suggestReplacements(input) {
  const { lines, statuses, moderateFactor } = input;
  const result = computeVerdict({ lines, statuses, moderateFactor });
  const culprits = culpritIds(result);
  return lines
    .filter((line) => culprits.has(line.entry.id))
    .map((line) => ({ key: line.key, options: optionsFor(line, input) }))
    .filter(({ options }) => options.length > 0);
}
