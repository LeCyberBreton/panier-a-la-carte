import { runningTotal } from "./runningTotal.js";

/** The difference accepted at the till before the receipt is checked (C4). */
export const DEFAULT_TOLERANCE = 100;

const TAKEN = ["taken", "replaced"];

/**
 * The items a checkout covers: taken or replaced, and not yet paid in an
 * earlier checkout of the list (C1).
 * @param {object[]} items The items of the trip, already those of its store.
 * @param {object[]} checkouts The checkouts of the list.
 * @returns {object[]} The items to pay.
 */
export function unpaidItems(items, checkouts) {
  const paid = new Set(checkouts.flatMap(({ itemIds }) => itemIds));
  return items.filter(
    ({ id, status }) => TAKEN.includes(status) && !paid.has(id),
  );
}

/**
 * What a checkout keeps of what was expected for the items it covers.
 * @param {object[]} items The items to pay.
 * @param {string|null} storeId The store.
 * @param {{products: object[], records: object[]}} known Every price noted.
 * @returns {{itemIds: string[], expectedCents: number, missing: number,
 *   estimated: number}} The items, and the total expected (PRX-01 to PRX-05).
 */
export function expectedOf(items, storeId, known) {
  const { cents, missing, estimated } = runningTotal(items, storeId, known);
  const itemIds = items.map(({ id }) => id);
  return { itemIds, expectedCents: cents, missing, estimated };
}

/**
 * What the amount paid says (2.4, À la caisse). The difference is the amount
 * paid less what was expected after the discount on the total (PRX-06). A
 * partial total cannot conclude, and without any price there is nothing to
 * conclude about; otherwise the difference is accepted up to
 * the tolerance, either way.
 * @param {{expectedCents: number, missing: number, discountCents: number,
 *   paidCents: number}} checkout The amounts, in whole cents.
 * @param {number} tolerance The difference accepted, in whole cents.
 * @returns {{difference: number, verdict: "partial"|"ok"|"check"|"none"}}
 */
export function checkoutVerdict(checkout, tolerance) {
  const difference =
    checkout.paidCents - (checkout.expectedCents - checkout.discountCents);
  if (checkout.expectedCents === 0 && checkout.missing > 0) {
    return { difference, verdict: "none" };
  }
  if (checkout.missing > 0) {
    return { difference, verdict: "partial" };
  }
  return {
    difference,
    verdict: Math.abs(difference) <= tolerance ? "ok" : "check",
  };
}
