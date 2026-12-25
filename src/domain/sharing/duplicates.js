import { itemKey } from "../shopping/itemKey.js";
import { isCompatible } from "./contributions.js";
import { partOf } from "./linkedLines.js";

const contributionOf = (host, incoming) =>
  host.contributions.find(({ sourceId }) => sourceId === incoming.id);
// The sender bought theirs already, and keeps ours on a line of its own.
const boughtApart = (host, incoming) =>
  incoming.contributions?.some(
    ({ sourceId, separate }) => sourceId === host.id && separate,
  );

const at = (value) => Date.parse(value);

/**
 * Finds the line held that a received line belongs to when no line held has
 * its identifier: the one it was merged into before (FUS-11), or one of the
 * same article (L3).
 * @param {object} incoming The item received.
 * @param {object[]} candidates The items of the list that receives.
 * @returns {{effect: string, checked: boolean, host: object,
 *   compatible: boolean}|null} Null when the line is a new article.
 */
export function findDuplicate(incoming, candidates) {
  // The line that holds it, before one already taken that only remembers it.
  const merged =
    candidates.find((host) => partOf(host, incoming.id)) ??
    candidates.find((host) => contributionOf(host, incoming));
  if (merged) {
    const { choice, sourceUpdatedAt } = contributionOf(merged, incoming);
    if (at(incoming.updatedAt) <= at(sourceUpdatedAt)) {
      return {
        effect: "merged",
        checked: false,
        host: merged,
        compatible: true,
      };
    }
    // After "set" the newer version is put again as a duplicate (FUS-17).
    const effect = choice === "set" ? "duplicate" : "updated";
    return { effect, checked: true, host: merged, compatible: true };
  }
  const key = itemKey(incoming.label);
  const host = candidates.find((one) => itemKey(one.label) === key);
  if (!host || boughtApart(host, incoming)) {
    return null;
  }
  const compatible = isCompatible(host, incoming);
  return { effect: "duplicate", checked: true, host, compatible };
}
