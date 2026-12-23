/**
 * What a recipe holds, for those who avoid something for religion, health or
 * choice: meat, fish, animal products, pork, alcohol, industrial products,
 * and the allergens (FOY-22). It is worked out from the ingredients, never
 * typed, and an optional ingredient counts as much as another.
 * @param {{lines: {ingredientId: string}[]}} recipe A recipe.
 * @param {Map<string, object>} byId The ingredients, by identifier.
 * @returns {{known: boolean, vegetarian?: boolean, vegan?: boolean,
 *   noPork?: boolean, noAlcohol?: boolean, homemade?: boolean,
 *   allergens: string[]|null}} Nothing is said when an ingredient is unknown
 *   or one of the user's own, whose labels are not given.
 */
export function recipeLabels(recipe, byId) {
  const entries = recipe.lines.map((line) => byId.get(line.ingredientId));
  if (entries.some((entry) => !entry || entry.origin === "own")) {
    return { known: false, allergens: null };
  }
  const diets = new Set(entries.flatMap((entry) => entry.diets));
  const vegetarian = !diets.has("meat") && !diets.has("fish");
  const allergens = entries.some((entry) => entry.allergens === null)
    ? null
    : [...new Set(entries.flatMap((entry) => entry.allergens))].sort();
  return {
    known: true,
    vegetarian,
    vegan: vegetarian && !diets.has("animal"),
    noPork: !diets.has("pork"),
    noAlcohol: !diets.has("alcohol"),
    homemade: !diets.has("processed"),
    allergens,
  };
}
