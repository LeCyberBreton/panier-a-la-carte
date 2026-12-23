/**
 * A valid recipe made of invented ingredients, for the tests.
 * @param {object} [changes] Fields to change.
 * @returns {object} The fields of a recipe.
 */
export function recipeFields(changes = {}) {
  return {
    title: "Leaf soup",
    servings: 4,
    meals: ["lunch", "dinner"],
    prepMinutes: 15,
    cookMinutes: 20,
    restMinutes: null,
    language: "en",
    lines: [
      { ingredientId: "leaf", quantity: 300, unit: "g", optional: false },
      { ingredientId: "stem", quantity: 1, unit: "piece", optional: true },
    ],
    steps: "Cook the leaves.",
    portable: false,
    equipment: [],
    mainIngredientId: "leaf",
    seasons: ["spring", "summer", "autumn", "winter"],
    state: "active",
    cost: 1,
    source: "personal",
    shareable: true,
    ...changes,
  };
}
