/**
 * Converts the quantity of a line to grams, which is what limits are in. A
 * piece needs its average weight and a liquid its density: without them the
 * quantity cannot be compared, and nothing is guessed.
 * @param {{unit: string, pieceWeightG: number|null,
 *   densityGPerMl: number|null}} ingredient The ingredient of the line.
 * @param {number} quantity The quantity, in the base unit of the ingredient.
 * @returns {number|null} Grams, or null when the conversion is unknown.
 */
export function gramsOf(ingredient, quantity) {
  const factors = {
    g: 1,
    ml: ingredient.densityGPerMl,
    piece: ingredient.pieceWeightG,
  };
  const factor = factors[ingredient.unit];
  return Number.isFinite(factor) && factor > 0 ? quantity * factor : null;
}
