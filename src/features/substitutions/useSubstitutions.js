import { useCallback, useMemo } from "react";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { resolveSubstitutions } from "../../domain/substitutions/resolve.js";
import { useResource } from "../shopping/useResource.js";

/**
 * Reads the user's own substitutions and puts them with the catalogue's.
 * @param {{all: () => Promise<object[]>}|null} repository The personal
 *   substitutions; without one, only the catalogue's are known.
 * @returns {{substitutions: object[], loaded: boolean, error: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} Every
 *   substitution, and the way to change the data.
 */
export function useSubstitutions(repository) {
  const load = useCallback(
    () => (repository ? repository.all() : Promise.resolve([])),
    [repository],
  );
  const { value, loaded, error, run } = useResource(load);
  const substitutions = useMemo(
    () => resolveSubstitutions(catalogue, value ?? []),
    [value],
  );
  return { substitutions, loaded, error, run };
}
