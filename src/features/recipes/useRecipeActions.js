import { useState } from "react";

import { recipeFieldsOf } from "../../domain/recipes/projectRecipes.js";
import { DOUBLE_TAP_MS, useOnce } from "../../ui/useOnce.js";

/**
 * What can be done with a recipe: duplicate it, suspend or reactivate it,
 * validate it when it is to try (REC-03, SUS-01, REC-25). A recipe of the
 * project is copied into the user's own, and suspended in the settings.
 * @param {{recipe: object, recipes: object, settings: object|null,
 *   run: Function, copyTitle: string}} options
 * @returns {{copy: object|null, duplicate: Function, toggle: Function,
 *   validate: Function}}
 */
export function useRecipeActions({
  recipe,
  recipes,
  settings,
  run,
  copyTitle,
}) {
  const [copy, setCopy] = useState(null);
  const project = recipe.origin === "project";
  const suspended = recipe.state === "suspended";
  const duplicate = useOnce(async () => {
    let made = null;
    const kept = await run(async () => {
      made = project
        ? await recipes.create({
            ...recipeFieldsOf(recipe),
            title: copyTitle,
            state: "active",
          })
        : await recipes.duplicate(recipe.id, copyTitle);
    });
    if (kept) {
      setCopy(made);
    }
  }, DOUBLE_TAP_MS);
  const toggle = () =>
    run(() =>
      project
        ? settings.setProjectRecipeSuspended(recipe.id, !suspended)
        : recipes.setState(recipe.id, suspended ? "active" : "suspended"),
    );
  const validate = () => run(() => recipes.setState(recipe.id, "active"));
  return { copy, duplicate, toggle, validate };
}
