// Foods always in stock at first (S23): salt, pepper, oils, vinegar, sauce
// and spices, used in small amounts. Each household changes its own.
export const DEFAULT_PANTRY = [
  "salt",
  "black-pepper",
  "olive-oil",
  "rapeseed-oil",
  "wine-vinegar",
  "soy-sauce",
  "cinnamon",
  "ground-cumin",
  "nutmeg",
  "turmeric",
];

/**
 * The foods always in stock (CRS-03): those kept, or the initial ones.
 * @param {string[]|null|undefined} saved The ingredients kept, if any.
 * @returns {string[]} Ingredient identifiers.
 */
export const pantryOf = (saved) => saved ?? DEFAULT_PANTRY;
