import { useCallback } from "react";

import { stepsOf } from "../../../domain/recipes/cookingSteps.js";
import { PEOPLE } from "../../../domain/recipes/portions.js";
import { BackLink } from "../../../ui/components/BackLink.jsx";
import { useIngredients } from "../../ingredients/useIngredients.js";
import { useResource } from "../../shopping/useResource.js";
import { readRecipe } from "../readRecipe.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { Cooking } from "./Cooking.jsx";
import styles from "./Cooking.module.css";

const DEFAULTS = { awake: true, aloud: false };

const isPeople = (people) =>
  people !== null && people >= PEOPLE.least && people <= PEOPLE.most;

/**
 * A recipe cooked one step at a time, on the whole screen, with its timers.
 * @param {{recipes: object, ingredients: object, settings: object|null,
 *   recipeId: string, people: number|null}} props The repositories, the
 *   recipe, and for how many people: its servings when the address says none.
 */
export function CookingScreen(props) {
  const { recipes, ingredients, settings, recipeId, people } = props;
  const { t, language } = useRecipeTexts();
  const load = useCallback(async () => {
    const [recipe, choices] = await Promise.all([
      readRecipe(recipes, settings, recipeId, language),
      settings ? settings.getCooking() : DEFAULTS,
    ]);
    return { recipe, choices };
  }, [recipes, settings, recipeId, language]);
  const { value, loaded, error } = useResource(load);
  const { entries } = useIngredients(ingredients);
  const recipe = value?.recipe;
  const steps = stepsOf(recipe?.steps);

  if (recipe && steps.length > 0) {
    return (
      <Cooking
        key={language}
        {...{ recipe, steps, entries, settings }}
        choices={value.choices}
        people={isPeople(people) ? people : recipe.servings}
      />
    );
  }
  return (
    <div className={styles.nothing}>
      <BackLink href={recipe ? `#/recipes/${recipeId}` : "#/recipes"}>
        {t(recipe ? "recipes.cooking.back" : "recipes.back")}
      </BackLink>
      {error && <p role="alert">{t(`recipes.error.${error}`)}</p>}
      {loaded && (
        <p>{t(recipe ? "recipes.cooking.noSteps" : "recipes.notFound")}</p>
      )}
    </div>
  );
}
