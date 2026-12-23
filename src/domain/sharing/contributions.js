// Three decimals are enough in every unit, and hide binary rounding errors.
const round = (value) => Math.round(value * 1000) / 1000;

/** How a received line is put with the line already held (3.5). */
export const DUPLICATE_CHOICES = ["add", "max", "set"];

/**
 * Whether two lines can be counted together (CRS-08): units that differ stay
 * on two lines, a line with no quantity goes with any.
 * @param {{quantity: number|null, unit: string|null}} held The line held.
 * @param {{quantity: number|null, unit: string|null}} received The new line.
 */
export function isCompatible(held, received) {
  return (
    held.quantity === null ||
    received.quantity === null ||
    held.unit === received.unit
  );
}

/**
 * How much a received line brings to the line held.
 * @param {"add"|"max"|"set"} choice What the user chose.
 * @param {number|null} before The quantity held before this line, FUS-16.
 * @param {number|null} quantity The quantity received.
 * @param {number|null} chosen The quantity typed, for "set".
 * @returns {number} The part of the quantity that comes from the received line.
 */
export function deltaOf(choice, before, quantity, chosen) {
  const base = before ?? 0;
  if (choice === "add") {
    return quantity ?? 0;
  }
  if (choice === "max") {
    return round(Math.max((quantity ?? 0) - base, 0));
  }
  return round((chosen ?? 0) - base);
}

/**
 * The memory of a line merged into another (FUS-11): which line, in which
 * version, how it was put, and what it brought.
 * @returns {object} The contribution to keep on the line that received it.
 */
export function makeContribution({ line, choice, before, delta, separate }) {
  return {
    sourceId: line.id,
    sourceUpdatedAt: line.updatedAt,
    choice,
    before,
    delta,
    separate,
  };
}

/**
 * The quantity of a line once a part of it is changed (FUS-13).
 * @param {number|null} held The quantity held.
 * @param {number} removed The part to take away, the old contribution.
 * @param {number} added The part to put, the new contribution.
 * @returns {number|null} The new quantity, or null when nothing is left.
 */
export function changeQuantity(held, removed, added) {
  const total = round((held ?? 0) - removed + added);
  return total > 0 ? total : null;
}
