import { useIngredients } from "../ingredients/useIngredients.js";
import { RecipeBasics, RecipeMore, RecipeOrigin } from "./RecipeFormParts.jsx";
import { RecipeLines } from "./RecipeLines.jsx";
import styles from "./Recipes.module.css";
import { useRecipeForm } from "./useRecipeForm.js";
import { useRecipeTexts } from "./useRecipeTexts.js";

function errorText(t, error) {
  if (error === "save" || error === "load") {
    return t(`recipes.error.${error}`);
  }
  return t(`recipes.form.error.${error}`, {
    defaultValue: t("recipes.form.error.other"),
  });
}

function RecipeForm({ form, change, entries, error, save, cancel }) {
  const { t } = useRecipeTexts();
  const set = (field) => (value) => change({ ...form, [field]: value });
  const submit = (event) => {
    event.preventDefault();
    save();
  };
  return (
    <form className={styles.form} onSubmit={submit}>
      <RecipeBasics form={form} set={set} />
      <RecipeLines form={form} change={change} entries={entries} />
      <RecipeMore form={form} set={set} />
      <RecipeOrigin form={form} set={set} />
      {error && (
        <p role="alert" className={styles.error}>
          {errorText(t, error)}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={styles.button}>
          {t("recipes.form.save")}
        </button>
        <button type="button" className={styles.button} onClick={cancel}>
          {t("recipes.form.cancel")}
        </button>
      </div>
    </form>
  );
}

/**
 * The form of a new recipe or of a stored one (REC-01, REC-02).
 * @param {{recipes: object, ingredients: object, recipeId: string|null}} props
 *   The repositories, and the recipe to change, or null for a new one.
 */
export function RecipeFormScreen({ recipes, ingredients, recipeId }) {
  const { t, language } = useRecipeTexts();
  const { entries } = useIngredients(ingredients);
  const state = useRecipeForm({ recipes, recipeId, language });
  const title = recipeId ? "recipes.form.titleEdit" : "recipes.form.titleNew";
  return (
    <>
      <h1>{t(title)}</h1>
      {state.missing && <p>{t("recipes.notFound")}</p>}
      {state.resumed && (
        <p className={styles.notice}>{t("recipes.form.draftKept")}</p>
      )}
      {state.form && <RecipeForm {...state} entries={entries} />}
    </>
  );
}
