// The measure each base unit is priced in, and how many units it holds (REF-01).
const MEASURES = {
  g: { measure: "kg", size: 1000 },
  ml: { measure: "l", size: 1000 },
  piece: { measure: "piece", size: 1 },
  bunch: { measure: "bunch", size: 1 },
};

/**
 * The price of one measure, not rounded (REF-02, REF-03).
 * @param {{cents: number, quantity: number, unit: string}} price The price of
 *   a quantity given in a base unit.
 * @returns {{cents: number, measure: "kg"|"l"|"piece"|"bunch"}}
 */
export function unitPrice({ cents, quantity, unit }) {
  const { measure, size } = MEASURES[unit];
  return { cents: (cents * size) / quantity, measure };
}

/** @returns {number} Decimals shown for a unit price (REF-04). */
export function unitDecimals({ cents, measure }) {
  return measure === "piece" && cents < 100 ? 3 : 2;
}

/**
 * How much a price went up or down, per measure.
 * @param {object} price The new price, as unitPrice takes it.
 * @param {object} previous The former one.
 * @returns {number|null} A percentage, or null when the measures differ and
 *   cannot be compared (REF-05).
 */
export function variation(price, previous) {
  const now = unitPrice(price);
  const before = unitPrice(previous);
  return now.measure === before.measure
    ? ((now.cents - before.cents) / before.cents) * 100
    : null;
}
