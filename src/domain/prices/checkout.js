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
 * What the amount paid says (2.4, À la caisse). The difference is the amount
 * paid less what was expected after the discount on the total (PRX-06). A
 * partial total cannot conclude; otherwise the difference is accepted up to
 * the tolerance, either way.
 * @param {{expectedCents: number, missing: number, discountCents: number,
 *   paidCents: number}} checkout The amounts, in whole cents.
 * @param {number} tolerance The difference accepted, in whole cents.
 * @returns {{difference: number, verdict: "partial"|"ok"|"check"}}
 */
export function checkoutVerdict(checkout, tolerance) {
  const difference =
    checkout.paidCents - (checkout.expectedCents - checkout.discountCents);
  if (checkout.missing > 0) {
    return { difference, verdict: "partial" };
  }
  return {
    difference,
    verdict: Math.abs(difference) <= tolerance ? "ok" : "check",
  };
}
