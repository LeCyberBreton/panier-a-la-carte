/**
 * Adds an ingredient to the lines of a recipe form, without a quantity yet.
 * The first ingredient becomes the main food until another is chosen.
 * @param {object} form The form of a recipe.
 * @param {{id: string, unit: string}} entry The ingredient.
 * @returns {object} The changed form.
 */
export function addLine(form, entry) {
  const line = {
    ingredientId: entry.id,
    quantity: "",
    unit: entry.unit,
    optional: false,
  };
  return {
    ...form,
    lines: [...form.lines, line],
    mainIngredientId: form.mainIngredientId || entry.id,
  };
}

/**
 * Changes one line of a recipe form.
 * @param {object} form The form of a recipe.
 * @param {number} index The line.
 * @param {object} changes Its new quantity or optional flag.
 * @returns {object} The changed form.
 */
export function changeLine(form, index, changes) {
  const lines = form.lines.map((line, i) =>
    i === index ? { ...line, ...changes } : line,
  );
  return { ...form, lines };
}

/**
 * Removes one line of a recipe form. When it was the main food, the first
 * line left takes its place.
 * @param {object} form The form of a recipe.
 * @param {number} index The line.
 * @returns {object} The changed form.
 */
export function removeLine(form, index) {
  const lines = form.lines.filter((_, i) => i !== index);
  const kept = lines.some(
    (line) => line.ingredientId === form.mainIngredientId,
  );
  const main = kept ? form.mainIngredientId : (lines[0]?.ingredientId ?? "");
  return { ...form, lines, mainIngredientId: main };
}
