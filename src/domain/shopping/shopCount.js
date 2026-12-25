// Beyond this many, a food is weighed: nobody counts 30 carrots.
const MOST = 10;
// The weights are usual ones: a little more than whole pieces buys no other.
const TOLERANCE = 0.15;

const whole = (quantity, weight) => Math.abs(quantity % weight) < 1e-6;

// A number of pieces that the user chose, kept as the weight of as many.
const isChosen = ({ quantity, weekQuantity }, weight) =>
  quantity !== weekQuantity && whole(quantity, weight);

// A weight that the user typed is shown as typed: only what the menus or a
// recipe ask for is counted, with what was merged into it (FUS-10).
const isAsked = ({ quantity, weekQuantity, contributions }) =>
  quantity === weekQuantity || contributions?.length > 0;

/**
 * How many pieces, bunches or pots to take in the shop for the weight an item
 * asks for (CRS-17): enough for it, never less than one. The item keeps its
 * weight, from which the prices, the merges and the updates are worked out.
 * @param {{quantity: number|null, unit: string|null,
 *   weekQuantity?: number|null, contributions?: object[]}} item The item.
 * @param {{weightG: number}|null|undefined} shop The usual weight of one, if
 *   its food is counted in shops.
 * @returns {number|null} The count, or null when the weight is to be shown.
 */
export function shopCount(item, shop) {
  const { quantity, unit, weekQuantity } = item;
  // Added by hand, an item is shown as it was typed.
  const byHand = (weekQuantity ?? null) === null;
  if (!shop || byHand || quantity === null || unit !== "g") {
    return null;
  }
  if (isChosen(item, shop.weightG)) {
    return Math.round(quantity / shop.weightG);
  }
  const count = Math.max(1, Math.ceil(quantity / shop.weightG - TOLERANCE));
  return isAsked(item) && count <= MOST ? count : null;
}

/**
 * The weight an item keeps for a number of pieces.
 * @param {number} count How many, not always whole: "0,5" is half a melon.
 * @param {{weightG: number}} shop The usual weight of one.
 * @returns {{quantity: number, unit: "g"}} What to store.
 */
export const weightOfCount = (count, { weightG }) => ({
  quantity: Math.round(count * weightG),
  unit: "g",
});
