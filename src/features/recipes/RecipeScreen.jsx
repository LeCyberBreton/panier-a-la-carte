import { useCallback, useState } from "react";

import { amountFor, withPeople } from "../../domain/recipes/recipeAddress.js";
import { useIngredients } from "../ingredients/useIngredients.js";
import { useResource } from "../shopping/useResource.js";
import { MainActions } from "./MainActions.jsx";
import { RecipeBalance } from "./RecipeBalance.jsx";
import { RecipeDetails } from "./RecipeDetails.jsx";
import { RecipeAllergens, RecipeLabels } from "./RecipeLabels.jsx";
import styles from "./Recipes.module.css";
import { readRecipe } from "./readRecipe.js";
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
      {recipe.origin === "project" && (
        <p className={styles.notice}>{t("recipes.projectNotice")}</p>
      )}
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

// Says that a recipe is suspended, or still to try.
function Notices({ recipe }) {
  const { t } = useRecipeTexts();
  const texts = [
    recipe.state === "suspended" && t("recipes.suspended"),
    recipe.state === "toTry" && t("recipes.toTryNotice"),
  ].filter(Boolean);
  return texts.map((text) => (
    <p key={text} className={styles.notice}>
      {text}
    </p>
  ));
}

/**
 * The sheet of one recipe, its markers, and what can be done with it: edit,
 * duplicate, suspend or reactivate (REC-03, SUS-01), cook it step by step, its
 * main action, and add it to the menu. A recipe of the project is read only.
 * @param {{recipes: object, ingredients: object, settings: object|null,
 *   recipeId: string, amount?: object|null}} props The repositories, the
 *   recipe to show, and for how many when a meal of the menus leads here.
 */
export function RecipeScreen(props) {
  const { recipes, ingredients, settings, recipeId } = props;
  const { t, language } = useRecipeTexts();
  const load = useCallback(
    () => readRecipe(recipes, settings, recipeId, language),
    [recipes, settings, recipeId, language],
  );
  const { value: recipe, loaded, error, run } = useResource(load);
  const { entries } = useIngredients(ingredients);
  const [chosen, setChosen] = useState(props.amount ?? null);
  const amount = chosen ?? amountFor(recipe?.servings);
  return (
    <>
      <BackLink href="#/recipes">{t("recipes.back")}</BackLink>
      {error && <p role="alert">{t(`recipes.error.${error}`)}</p>}
      {loaded && !recipe && <p>{t("recipes.notFound")}</p>}
      {recipe && (
        <>
          <h1>{recipe.title}</h1>
          <Notices recipe={recipe} />
          <RecipeAllergens recipe={recipe} entries={entries} />
          <RecipeDetails
            {...{ recipe, entries, amount }}
            onPeople={(people) => setChosen(withPeople(amount, people))}
          >
            <RecipeLabels recipe={recipe} entries={entries} />
          </RecipeDetails>
          <RecipeBalance recipe={recipe} entries={entries} />
          <Actions {...{ recipe, recipes, settings, run }} />
          <MainActions recipe={recipe} amount={amount} />
        </>
      )}
    </>
  );
}
