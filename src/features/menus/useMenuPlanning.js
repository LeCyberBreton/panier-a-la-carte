import { useMemo } from "react";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { generateWeek } from "../../domain/menus/generate.js";
import { countChanged } from "../../domain/menus/generated.js";
import { mergeSlots, plannedSlots } from "../../domain/menus/plannedMeals.js";
import { recipeLabels } from "../../domain/recipes/recipeLabels.js";
import { useIngredients } from "../ingredients/useIngredients.js";
import { useRecipes } from "../recipes/useRecipes.js";
import { useWeek } from "./useWeek.js";

// The recipes of the project and of the user, with their labels.
function useLabelledRecipes(recipes, settings, entries) {
  const { value } = useRecipes(recipes, settings);
  return useMemo(() => {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    const labelled = (value ?? []).map((recipe) => ({
      ...recipe,
      labels: recipeLabels(recipe, byId),
    }));
    return {
      byId,
      recipes: labelled,
      loaded: value !== null && value !== undefined,
    };
  }, [value, entries]);
}

// Fills the week (MEN-20); another seed gives another week (2.2). It says what
// it did, so that it can be told and undone (ERG-03). It starts from the
// saved week: a change just made, as to the leftovers, may not show yet. The
// meals not planned stay as saved (MEN-32).
async function generation({
  weekId,
  planned,
  context,
  weeks,
  run,
  ...options
}) {
  const { onlyEmpty, another } = options;
  let done = null;
  const fill = (week) => {
    const previous = { slots: week.slots, seed: week.seed ?? 0 };
    const seed = previous.seed + (another ? 1 : 0);
    const shown = plannedSlots(week.slots, planned);
    const filled = generateWeek({
      week: { ...week, slots: shown, seed },
      onlyEmpty,
      ...context,
    });
    const slots = mergeSlots(week.slots, shown, filled);
    const changed = countChanged(shown, filled);
    done = { previous, slots, changed };
    return { slots, seed };
  };
  const kept = await run(() => weeks.fillSlots(weekId, fill));
  return kept ? done : null;
}

/**
 * A week and all that its generation needs: the people, the time limits of
 * each day, the budget, the food groups of the catalogue, the recipes with their labels and the ingredients. `context` is
 * null until everything is read, so that nothing is generated from half the
 * data.
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, monday: string}} props The repositories and the
 *   Monday of the week.
 * @returns {object} As useWeek, with context, recipeOf, and generate, which
 *   tells what it did: the slots before, the slots now, and how many changed.
 */
export function useMenuPlanning(props) {
  const { recipes, ingredients, settings } = props;
  const week = useWeek(props);
  const { entries, loaded } = useIngredients(ingredients);
  const labelled = useLabelledRecipes(recipes, settings, entries);
  const { value, run } = week;
  const context = useMemo(
    () =>
      value && loaded && labelled.loaded
        ? {
            recipes: labelled.recipes,
            byId: labelled.byId,
            people: new Map(
              value.everyone.map((person) => [person.id, person]),
            ),
            dayLimits: value.limits,
            nutrition: catalogue.nutrition,
            budget: value.budget,
          }
        : null,
    [value, loaded, labelled],
  );
  const recipeOf = (id) => labelled.recipes.find((recipe) => recipe.id === id);
  // Fills the week (MEN-20); another seed gives another week (2.2).
  const generate = (options) =>
    generation({
      ...{ weekId: value.week.id, planned: value.planned },
      ...{ context, weeks: props.weeks, run },
      ...options,
    });
  return { ...week, context, recipeOf, generate };
}
