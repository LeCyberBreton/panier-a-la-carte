// Nothing typed is fine; otherwise a number above zero, with a comma or a point.
function optionalAmount(text) {
  const trimmed = text.trim().replace(",", ".");
  if (trimmed === "") {
    return null;
  }
  const number = Number(trimmed);
  return Number.isFinite(number) && number > 0 ? number : undefined;
}

/**
 * Reads the form of an ingredient of the user's own.
 * @param {{name: string, aisle: string, unit: string, extra: string,
 *   category: string|null, cheeseTypes: string[]}} form
 *   What was typed: `extra` is the weight of a piece or the mass of a
 *   millilitre, depending on the unit.
 * @returns {{fields: object}|{error: "errorName"|"errorNumber"}} The record
 *   fields, or what is wrong.
 */
export function readOwnIngredient(form) {
  const { name, aisle, unit, extra, category, cheeseTypes } = form;
  const trimmed = name.trim();
  if (!trimmed) {
    return { error: "errorName" };
  }
  const amount = unit === "g" ? null : optionalAmount(extra);
  if (amount === undefined) {
    return { error: "errorNumber" };
  }
  return {
    fields: {
      name: trimmed,
      aisle,
      unit,
      pieceWeightG: unit === "piece" ? amount : null,
      densityGPerMl: unit === "ml" ? amount : null,
      category,
      cheeseTypes,
    },
  };
}
