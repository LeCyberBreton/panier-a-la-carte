import { mergeRecord } from "../backup/mergeRecord.js";
import { PURCHASE_GROUPS } from "../backup/tableRules.js";
import { findDuplicate } from "./duplicates.js";
import { asVersionOf, findLinked, ownPart } from "./linkedLines.js";

const GROUP = PURCHASE_GROUPS.shoppingItem;

function sameVersion(a, b) {
  return (
    a.updatedAt === b.updatedAt &&
    (a.purchaseUpdatedAt ?? null) === (b.purchaseUpdatedAt ?? null) &&
    a.deletedAt === b.deletedAt
  );
}

/**
 * What a received line would do to the item already held under its identifier
 * (FUS-03). Kinds: "new", "same", "changed", "kept" (the local version is
 * more recent), "deleted".
 * @param {object|undefined} local The item held, if any.
 * @param {object} incoming The item received.
 * @returns {{effect: string, checked: boolean, merged: object|null}|null}
 *   Null when the line changes nothing worth showing.
 */
function describe(local, incoming) {
  if (!local) {
    return incoming.deletedAt
      ? null
      : { effect: "new", checked: true, merged: incoming };
  }
  if (incoming.deletedAt && local.deletedAt) {
    return null;
  }
  const merged = mergeRecord(local, incoming, GROUP);
  if (merged === local) {
    const same = sameVersion(local, incoming);
    return { effect: same ? "same" : "kept", checked: false, merged: null };
  }
  if (merged.deletedAt) {
    return { effect: "deleted", checked: false, merged };
  }
  const effect = local.deletedAt ? "new" : "changed";
  return { effect, checked: true, merged };
}

/**
 * Whether a line can be checked: one that is the same, or already merged,
 * changes nothing.
 * @param {{effect: string}} line A line compared.
 */
export const isInert = ({ effect }) => effect === "same" || effect === "merged";

const duplicateLine = (incoming, { host, ...found }) => ({
  ...{ id: incoming.id, incoming, local: host, host, merged: null },
  ...found,
});

// A line unknown here that already counts one held (FUS-42, FUS-43).
function linkedLine(host, incoming) {
  const own = ownPart(host, incoming);
  if (own) {
    const found = { effect: "duplicate", checked: true, compatible: true };
    return duplicateLine(own, { host, ...found });
  }
  const version = asVersionOf(host, incoming);
  const line = describe(host, version);
  return line && { id: incoming.id, incoming: version, local: host, ...line };
}

/**
 * Compares the received items with those held, line by line.
 * @param {object[]} localItems Every item held, removed ones too.
 * @param {object[]} incomingItems The items received.
 * @param {object[]} [candidates] The items of the list that receives,
 *   removed ones too, where a received line may be a duplicate (FUS-10 to FUS-17).
 * @returns {{id: string, effect: string, checked: boolean, incoming: object,
 *   local: object|null, merged: object|null}[]} One line for each item that
 *   matters, with what is checked at first (3.5).
 */
export function compareLines(localItems, incomingItems, candidates = []) {
  const byId = new Map(localItems.map((item) => [item.id, item]));
  const present = candidates.filter((item) => !item.deletedAt);
  return incomingItems.flatMap((incoming) => {
    const local = byId.get(incoming.id) ?? null;
    const linked = !local && findLinked(incoming, candidates);
    if (linked) {
      return linkedLine(linked, incoming) ?? [];
    }
    const duplicate =
      !local && !incoming.deletedAt && findDuplicate(incoming, present);
    if (duplicate) {
      return [duplicateLine(incoming, duplicate)];
    }
    const line = describe(local ?? undefined, incoming);
    return line ? [{ id: incoming.id, incoming, local, ...line }] : [];
  });
}
