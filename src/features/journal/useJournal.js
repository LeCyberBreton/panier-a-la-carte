import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { resolveIngredients } from "../../domain/ingredients/resolve.js";
import { plannedSlots } from "../../domain/menus/plannedMeals.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";
import { useResource } from "../shopping/useResource.js";

/**
 * Reads the journal, the people it is about, and what its screens draw on:
 * the weeks and recipes of the meals to link (J6), the foods of the pantry
 * and the ingredients with their names, and whether the landmarks show
 * (J10). The recipes of the project are read suspended or not: a meal already
 * planned stays what it was.
 * @param {{journal: object, people: object, weeks: object, recipes: object,
 *   settings: object, ingredients: object}} stores The repositories.
 * @returns {ReturnType<typeof useResource>} The value holds `entries`,
 *   `people`, `weeks`, `recipes` by id, `pantry`, `ingredients` and
 *   `landmarks`.
 */
export function useJournal(stores) {
  const { journal, people, weeks, recipes, settings, ingredients } = stores;
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const load = useCallback(async () => {
    const [entries, all, weekly, planned, own] = await Promise.all([
      journal.all(),
      people.all(),
      weeks.all(),
      settings.getPlannedMeals(),
      recipes.all(),
    ]);
    const known = [...projectRecipes(catalogue.recipes, language, []), ...own];
    return {
      entries,
      people: all,
      weeks: weekly.map((week) => ({
        ...week,
        slots: plannedSlots(week.slots, planned),
      })),
      recipes: new Map(known.map((recipe) => [recipe.id, recipe])),
      pantry: await settings.getPantry(),
      ingredients: resolveIngredients(catalogue, await ingredients.all()),
      landmarks: await settings.getLandmarks(),
    };
  }, [journal, people, weeks, recipes, settings, ingredients, language]);
  return useResource(load);
}
