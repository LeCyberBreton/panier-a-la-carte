import { useCallback, useMemo } from "react";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { resolveIngredients } from "../../domain/ingredients/resolve.js";
import { useResource } from "../shopping/useResource.js";

/**
 * Reads the personal records and puts them with the embedded catalogue.
 * @param {{all: () => Promise<object[]>}} repository The personal ingredients.
 * @returns {{entries: object[], loaded: boolean, error: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} Every
 *   ingredient, and the way to change the data.
 */
export function useIngredients(repository) {
  const load = useCallback(() => repository.all(), [repository]);
  const { value, loaded, error, run } = useResource(load);
  const entries = useMemo(
    () => (value ? resolveIngredients(catalogue, value) : []),
    [value],
  );
  return { entries, loaded, error, run };
}
