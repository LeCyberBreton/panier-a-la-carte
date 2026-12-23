import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";
import { useResource } from "../shopping/useResource.js";

const none = () => Promise.resolve([]);

/**
 * Reads the recipes, and again after each change: those of the project, in
 * the language of the interface, then the user's own.
 * @param {{all: () => Promise<object[]>}} recipes The recipe repository.
 * @param {object|null} [settings] The settings, which hold the project
 *   recipes the user suspended.
 * @returns {{value: object[]|null, loaded: boolean, error: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}}
 */
export function useRecipes(recipes, settings) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const load = useCallback(async () => {
    const suspended = settings ? settings.getSuspendedProjectRecipes() : none();
    const [own, project] = await Promise.all([recipes.all(), suspended]);
    return { own, suspended: project };
  }, [recipes, settings]);
  const resource = useResource(load);
  const { value } = resource;
  const all = useMemo(
    () =>
      value && [
        ...projectRecipes(catalogue.recipes, language, value.suspended),
        ...value.own,
      ],
    [value, language],
  );
  return { ...resource, value: all };
}
