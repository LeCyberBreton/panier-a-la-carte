const at = (value) => Date.parse(value);
const round = (value) => Math.round(value * 1000) / 1000;

const SHARED_FIELDS = [
  ...["label", "quantity", "unit", "aisle", "storeId"],
  ...["status", "replacement", "priceRecordIds", "purchaseUpdatedAt"],
  ...["updatedAt", "deletedAt"],
];

/**
 * The part a line holds of another one, when the other was put into it. A part
 * bought on a line of its own is not in the line (FUS-14).
 * @param {object} line The line that may hold the other.
 * @param {string} id The identifier of the other.
 * @returns {object|undefined} The contribution, if any.
 */
export const partOf = (line, id) =>
  line.contributions?.find(
    ({ sourceId, separate }) => sourceId === id && !separate,
  );

/**
 * Finds the line held that a received line already counts: both stand for the
 * same article, under two identifiers (FUS-42).
 * @param {object} incoming The item received.
 * @param {object[]} candidates The items of the list that receives.
 */
export const findLinked = (incoming, candidates) =>
  candidates.find(({ id }) => partOf(incoming, id));

/**
 * The received line as a version of the line held, so that the most recent of
 * the two wins, purchase and deletion included. What ties the line held to its
 * own menus stays.
 * @param {object} host The line held.
 * @param {object} incoming The item received, that counts the line held.
 */
export function asVersionOf(host, incoming) {
  const fields = SHARED_FIELDS.map((name) => [name, incoming[name]]);
  const others = incoming.contributions.filter(
    ({ sourceId }) => sourceId !== host.id,
  );
  const link = {
    sourceId: incoming.id,
    sourceUpdatedAt: incoming.updatedAt,
    choice: "add",
    before: null,
    delta: 0,
    separate: false,
  };
  return {
    ...host,
    ...Object.fromEntries(fields),
    contributions: [...others, link],
  };
}

/**
 * What the sender brings on their own, when the line held was changed here
 * since they counted it and their line never came back: the old part of the
 * line held is taken away, not to count it twice (FUS-43).
 * @param {object} host The line held.
 * @param {object} incoming The item received, that counts the line held.
 * @returns {object|null} The received line with its own part alone; null when
 *   the most recent version is enough.
 */
export function ownPart(host, incoming) {
  const { choice, sourceUpdatedAt, delta } = partOf(incoming, host.id);
  const changedHere = at(host.updatedAt) > at(sourceUpdatedAt);
  const comparable =
    choice === "add" &&
    host.quantity !== null &&
    incoming.quantity !== null &&
    host.unit === incoming.unit;
  if (
    !changedHere ||
    !comparable ||
    partOf(host, incoming.id) ||
    host.deletedAt ||
    incoming.deletedAt
  ) {
    return null;
  }
  const quantity = round(incoming.quantity - delta);
  return quantity > 0 ? { ...incoming, quantity } : null;
}
