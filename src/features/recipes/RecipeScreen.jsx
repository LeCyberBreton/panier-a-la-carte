import { useCallback } from "react";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";
import { useIngredients } from "../ingredients/useIngredients.js";
import { useResource } from "../shopping/useResource.js";
import { RecipeBalance } from "./RecipeBalance.jsx";
import { AddToMenu } from "./AddToMenu.jsx";
import { RecipeDetails } from "./RecipeDetails.jsx";
import { RecipeLabels } from "./RecipeLabels.jsx";
import styles from "./Recipes.module.css";
import { useRecipeActions } from "./useRecipeActions.js";
import { useRecipeTexts } from "./useRecipeTexts.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";

function Button({ onClick, children }) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      {children}
    </button>
  );
}

// Edit (one's own recipes only) and duplicate, as icons alone (SIM-13).
function CopyActions({ recipe, onDuplicate }) {
  const { t } = useRecipeTexts();
  const name = recipe.title;
  return (
    <>
      {recipe.origin !== "project" && (
        <IconAction
          kind="edit"
          href={`#/recipes/${recipe.id}/edit`}
          label={t("recipes.editNamed", { name })}
        />
      )}
      <IconAction
        kind="duplicate"
        label={t("recipes.duplicateNamed", { name })}
        onClick={onDuplicate}
      />
    </>
  );
}

function Actions({ recipe, recipes, settings, run }) {
  const { t } = useRecipeTexts();
  const copyTitle = t("recipes.copyTitle", { title: recipe.title });
  const actions = useRecipeActions({
    recipe,
    recipes,
    settings,
    run,
    copyTitle,
  });
  const suspended = recipe.state === "suspended";
  return (
    <>
      <div className={styles.actions}>
        <CopyActions recipe={recipe} onDuplicate={actions.duplicate} />
        <Button onClick={actions.toggle}>
          {t(suspended ? "recipes.reactivate" : "recipes.suspend")}
        </Button>
        {recipe.state === "toTry" && (
          <Button onClick={actions.validate}>{t("recipes.validate")}</Button>
        )}
      </div>
      <div role="status">
        {actions.copy && (
          <a href={`#/recipes/${actions.copy.id}`}>
            {t("recipes.duplicated", { title: actions.copy.title })}
          </a>
        )}
      </div>
    </>
  );
}

// Says that a recipe is the project's, suspended, or still to try.
function Notices({ recipe }) {
  const { t } = useRecipeTexts();
  const texts = [
    recipe.origin === "project" && t("recipes.projectNotice"),
    recipe.state === "suspended" && t("recipes.suspended"),
    recipe.state === "toTry" && t("recipes.toTryNotice"),
  ].filter(Boolean);
  return texts.map((text) => (
    <p key={text} className={styles.notice}>
      {text}
    </p>
  ));
}

// A recipe of the project, from the embedded catalogue, or one of the user's.
async function readRecipe(recipes, settings, recipeId, language) {
  const project = catalogue.recipes.find((recipe) => recipe.id === recipeId);
  if (!project) {
    return recipes.get(recipeId);
  }
  const suspended = settings ? await settings.getSuspendedProjectRecipes() : [];
  return projectRecipes([project], language, suspended)[0];
}

/**
 * The sheet of one recipe, its markers, and what can be done with it: edit,
 * duplicate, suspend or reactivate (REC-03, SUS-01), and add it to the menu,
 * its main action. A recipe of the project is read only.
 * @param {{recipes: object, ingredients: object, settings: object|null,
 *   recipeId: string}} props The repositories, and the recipe to show.
 */
export function RecipeScreen({ recipes, ingredients, settings, recipeId }) {
  const { t, language } = useRecipeTexts();
  const load = useCallback(
    () => readRecipe(recipes, settings, recipeId, language),
    [recipes, settings, recipeId, language],
  );
  const { value: recipe, loaded, error, run } = useResource(load);
  const { entries } = useIngredients(ingredients);
  return (
    <>
      <BackLink href="#/recipes">{t("recipes.back")}</BackLink>
      {error && <p role="alert">{t(`recipes.error.${error}`)}</p>}
      {loaded && !recipe && <p>{t("recipes.notFound")}</p>}
      {recipe && (
        <>
          <h1>{recipe.title}</h1>
          <Notices recipe={recipe} />
          <RecipeLabels recipe={recipe} entries={entries} />
          <RecipeDetails recipe={recipe} entries={entries} />
          <RecipeBalance recipe={recipe} entries={entries} />
          <Actions {...{ recipe, recipes, settings, run }} />
          <AddToMenu recipe={recipe} />
        </>
      )}
    </>
  );
}
