import { ratioOf } from "./ratio.js";
import { ceilingFor, DEFAULT_MODERATE_FACTOR } from "./statuses.js";
import { SUBGROUPS } from "../ingredients/subgroups.js";

// Sums of fractions drift in the last digits: this keeps a limit reached
// exactly from counting as passed.
const TOLERANCE = 1e-9;

function addLine(group, line, subgroup) {
  const result = ratioOf(line, subgroup);
  if (result.unknown) {
    group.unknown.push({ id: line.entry.id, reason: result.unknown });
    return;
  }
  group.sum += result.ratio;
  if (result.ratio > 0) {
    group.contributions.push({ id: line.entry.id, ratio: result.ratio });
  }
}

function sumGroup(lines, subgroup, ceiling) {
  const group = { ceiling, sum: 0, contributions: [], unknown: [] };
  lines.forEach((line) => addLine(group, line, subgroup));
  group.contributions.sort((a, b) => b.ratio - a.ratio);
  group.exceeded = group.sum > ceiling + TOLERANCE;
  return group;
}

function verdictOf(groups) {
  const exceeded = Object.values(groups).filter((group) => group.exceeded);
  if (exceeded.length > 0) {
    // A quantity of zero is allowed for nothing: lowering it cannot help.
    const hopeless = exceeded.some((group) =>
      group.contributions.some(({ ratio }) => ratio === Infinity),
    );
    return hopeless ? "incompatible" : "adjust";
  }
  const unknown = Object.values(groups).some((g) => g.unknown.length > 0);
  return unknown ? "unevaluated" : "compatible";
}

/**
 * Works out whether a meal suits a person, for the sub-groups that person
 * limits. The ratios of every ingredient are added up for each sub-group, so
 * that two ingredients each under their limit can go over it together (CAT-10,
 * CAT-11). An unknown content is never counted as harmless: unless a sub-group
 * is already over its limit, it makes the verdict "unevaluated".
 * @param {{lines: {entry: object, quantity: number}[],
 *   statuses: Record<string, "tolerated"|"moderate"|"limited">,
 *   moderateFactor?: number}} input The ingredients with their quantity in the
 *   portion of this person, and what the person does with each sub-group; a
 *   sub-group left out is tolerated.
 * @returns {{verdict: "compatible"|"adjust"|"incompatible"|"unevaluated",
 *   groups: Record<string, object>}} The verdict, and the detail by limited
 *   sub-group: ceiling, sum of ratios, contributions and unknown contents.
 */
export function computeVerdict({
  lines,
  statuses,
  moderateFactor = DEFAULT_MODERATE_FACTOR,
}) {
  const groups = {};
  for (const subgroup of SUBGROUPS) {
    const ceiling = ceilingFor(statuses[subgroup], moderateFactor);
    if (ceiling !== null) {
      groups[subgroup] = sumGroup(lines, subgroup, ceiling);
    }
  }
  return { verdict: verdictOf(groups), groups };
}
