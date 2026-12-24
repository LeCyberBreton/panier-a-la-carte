import {
  filterRecipes,
  filterToLoosen,
} from "../../domain/recipes/recipeSearch.js";
import { Icon } from "../../ui/Icon.jsx";
import { ChevronRight } from "../../ui/icons/index.js";
import { ShowMore } from "../../ui/components/ShowMore.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { usePaged } from "../../ui/usePaged.js";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredients } from "../ingredients/useIngredients.js";
import { useRemoval } from "../shopping/useRemoval.js";
import { BackupReminder } from "./backup/BackupReminder.jsx";
import { RecipeFilters } from "./RecipeFilters.jsx";
import {
  FridgeLink,
  MoreRecipeActions,
  NewRecipe,
  RecipesHeader,
} from "./RecipesHeader.jsx";
import cards from "./RecipeList.module.css";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";
import { useRecipeFilters } from "./useRecipeFilters.js";
import { useRecipes } from "./useRecipes.js";

function Row({ recipe, onRemove }) {
  const { t, list } = useRecipeTexts();
  const project = recipe.origin === "project";
  const marks = [
    list("meal", recipe.meals),
    project && t("recipes.project"),
    recipe.state === "suspended" && t("recipes.suspended"),
    recipe.state === "toTry" && t("recipes.toTry"),
  ].filter(Boolean);
  return (
    <li className={cards.row}>
      <a className={cards.link} href={`#/recipes/${recipe.id}`}>
        {recipe.title}
        <span className={cards.detail}>{marks.join(SEPARATOR)}</span>
        <Icon glyph={ChevronRight} />
      </a>
      {!project && (
        <IconAction
          kind="remove"
          className={cards.remove}
          label={t("recipes.removeNamed", { name: recipe.title })}
          onClick={onRemove}
        />
      )}
    </li>
  );
}

// Between the parts of a summary, in every language.
const SEPARATOR = " · ";

// How many recipes are shown, or which filter to loosen to find some (RCH-07).
function Count({ all, found, filters }) {
  const { t } = useRecipeTexts();
  const loosen = found.length === 0 && filterToLoosen(all, filters);
  return (
    <p role="status">
      {found.length > 0
        ? t("recipes.search.count", { count: found.length })
        : t("recipes.search.none")}
      {loosen &&
        ` ${t("recipes.search.loosen", { filter: t(`recipes.search.filter.${loosen}`) })}`}
    </p>
  );
}

// The search, the other actions, then the recipes found, each with a way to
// delete it.
function Found({ all, entries, remove, touring }) {
  const { t } = useRecipeTexts();
  const search = useRecipeFilters();
  const found = filterRecipes(all, search.filters);
  const { shown, rest, more } = usePaged(found);
  const mains = [...new Set(all.map((recipe) => recipe.mainIngredientId))];
  return (
    <>
      {all.length > 0 && (
        <div data-tour="recipes-search">
          <RecipeFilters {...search} mains={mains} entries={entries} />
          <Count all={all} found={found} filters={search.filters} />
        </div>
      )}
      <MoreRecipeActions touring={touring} />
      <ul
        className={styles.list}
        aria-label={t("recipes.list")}
        data-tour="recipes-list"
      >
        {shown.map((recipe) => (
          <Row
            key={recipe.id}
            recipe={recipe}
            onRemove={() => remove(recipe)}
          />
        ))}
      </ul>
      <ShowMore rest={rest} onMore={more} />
    </>
  );
}

/**
 * Every recipe, found by title and filters (2.8), the way to type a new one,
 * and to delete one with an undo (REC-03, UX-02).
 * @param {{recipes: object, ingredients: object, settings: object|null,
 *   tourEntry?: object, touring?: boolean}} props The repositories, the
 *   entry of the tour, and whether it runs.
 */
export function RecipesScreen({
  recipes,
  ingredients,
  settings,
  tourEntry = null,
  touring = false,
}) {
  const { t } = useRecipeTexts();
  const { value, loaded, error, run } = useRecipes(recipes, settings);
  const { removed, remove, undo } = useRemoval(recipes, run);
  const { entries } = useIngredients(ingredients);
  const all = value ?? [];
  return (
    <>
      <RecipesHeader tourEntry={tourEntry} />
      {error && <p role="alert">{t(`recipes.error.${error}`)}</p>}
      {loaded && all.length === 0 && <p>{t("recipes.empty")}</p>}
      {all.some((recipe) => recipe.origin !== "project") && (
        <BackupReminder settings={settings} />
      )}
      {loaded && all.length > 0 && <FridgeLink />}
      <Found {...{ all, entries, remove, touring }} />
      <UndoNotice
        message={removed && t("recipes.removed", { name: removed.title })}
        action={t("recipes.undo")}
        onUndo={undo}
      />
      <NewRecipe />
    </>
  );
}
