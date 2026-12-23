import { useEffect, useState } from "react";

import {
  emptyRecipeForm,
  readRecipeForm,
  recipeToForm,
} from "../../domain/recipes/recipeForm.js";
import { useOnce } from "../../ui/useOnce.js";

// A draft that cannot be kept is not worth stopping the typing for.
const ignore = () => null;

async function startingForm(recipes, key, recipeId, language) {
  const draft = await recipes.getDraft(key).catch(ignore);
  if (draft) {
    return { form: draft, resumed: true, missing: false };
  }
  if (!recipeId) {
    return { form: emptyRecipeForm(language), resumed: false, missing: false };
  }
  const recipe = await recipes.get(recipeId);
  return recipe
    ? { form: recipeToForm(recipe), resumed: false, missing: false }
    : { form: null, resumed: false, missing: true };
}

// Writes the recipe, forgets its draft, and shows its sheet.
async function store(recipes, recipeId, fields) {
  if (recipeId) {
    await recipes.update(recipeId, fields);
  }
  const id = recipeId ?? (await recipes.create(fields)).id;
  await recipes.clearDraft(recipeId ?? "new").catch(ignore);
  window.location.hash = `#/recipes/${id}`;
}

/**
 * The form of a recipe, new or stored, kept as a draft at each change so that
 * leaving the screen loses nothing (REC-02).
 * @param {{recipes: object, recipeId: string|null, language: string}} options
 *   The repository, the recipe to change (null for a new one), and the
 *   language a new recipe starts in.
 * @returns {{form: object|null, resumed: boolean, missing: boolean,
 *   error: string|null, change: (form: object) => void,
 *   save: () => Promise<void>, cancel: () => Promise<void>}}
 */
export function useRecipeForm({ recipes, recipeId, language }) {
  const key = recipeId ?? "new";
  const [state, setState] = useState({ form: null, resumed: false });
  const [error, setError] = useState(null);

  useEffect(() => {
    let live = true;
    startingForm(recipes, key, recipeId, language).then(
      (start) => live && setState(start),
      () => live && setError("load"),
    );
    return () => {
      live = false;
    };
  }, [recipes, key, recipeId, language]);

  const change = (form) => {
    setState((current) => ({ ...current, form }));
    recipes.saveDraft(key, form).catch(ignore);
  };

  const save = useOnce(async () => {
    const result = readRecipeForm(state.form);
    setError(result.error ?? null);
    if (!result.error) {
      await store(recipes, recipeId, result.fields).catch(() =>
        setError("save"),
      );
    }
  });

  const cancel = async () => {
    await recipes.clearDraft(key).catch(ignore);
    window.location.hash = recipeId ? `#/recipes/${recipeId}` : "#/recipes";
  };

  return { ...state, error, change, save, cancel };
}
