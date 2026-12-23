import { useState } from "react";

import { NO_FILTERS } from "../../domain/recipes/recipeSearch.js";

/**
 * The filters of the recipe list, and the way to change or clear them in one
 * gesture (RCH-06).
 * @returns {{filters: object, set: (name: string) => (value: unknown) => void,
 *   clear: () => void}}
 */
export function useRecipeFilters() {
  const [filters, setFilters] = useState(NO_FILTERS);
  return {
    filters,
    set: (name) => (value) =>
      setFilters((current) => ({ ...current, [name]: value })),
    clear: () => setFilters(NO_FILTERS),
  };
}
