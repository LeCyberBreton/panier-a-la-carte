import { lowFodmapLabels } from "../../domain/recipes/lowFodmap.js";
import { recipeLabels } from "../../domain/recipes/recipeLabels.js";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// The markers that apply, as text keys, in a stable order.
function keysOf(labels, recipe) {
  return [
    ...lowFodmapLabels(recipe.lowIn),
    labels.vegan ? "vegan" : labels.vegetarian && "vegetarian",
    labels.noPork ? "noPork" : "pork",
    labels.noAlcohol ? "noAlcohol" : "alcohol",
    labels.homemade && "homemade",
  ].filter(Boolean);
}

// "FODMAP ↓" is read "Low in FODMAP": the arrow means nothing aloud (S7).
function Label({ text, t }) {
  if (!text.endsWith(" ↓")) {
    return text;
  }
  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className={styles.spoken}>
        {t("recipes.labels.lowSpoken", { name: text.slice(0, -2) })}
      </span>
    </>
  );
}

function allergenText(t, allergens) {
  if (allergens === null) {
    return t("recipes.labels.allergensUnknown");
  }
  if (allergens.length === 0) {
    return t("recipes.labels.noAllergen");
  }
  const list = allergens.map((a) => t(`ingredients.allergen.${a}`));
  return t("recipes.labels.allergens", { list: list.join(", ") });
}

/**
 * The allergens of a recipe, worked out from its ingredients. They stay at the
 * top of its sheet, before anything else: they matter most.
 * @param {{recipe: object, entries: object[]}} props The recipe, and every
 *   ingredient.
 */
export function RecipeAllergens({ recipe, entries }) {
  const { t, byId } = useRecipeTexts(entries);
  const labels = recipeLabels(recipe, byId);
  return (
    <p
      className={
        labels.known ? `${styles.label} ${styles.allergens}` : styles.detail
      }
    >
      {labels.known
        ? allergenText(t, labels.allergens)
        : t("recipes.labels.unknown")}
    </p>
  );
}

/**
 * What a recipe holds for those who avoid something: vegetarian, vegan,
 * pork, alcohol and industrial products, worked out from its
 * ingredients; and, for a recipe of the project designed so, "low FODMAP"
 * or the sub-groups it is low in, which is no verdict.
 * @param {{recipe: object, entries: object[]}} props The recipe, and every
 *   ingredient.
 */
export function RecipeLabels({ recipe, entries }) {
  const { t, byId } = useRecipeTexts(entries);
  const labels = recipeLabels(recipe, byId);
  if (!labels.known) {
    return null;
  }
  return (
    <>
      <ul className={styles.labels} aria-label={t("recipes.labels.title")}>
        {keysOf(labels, recipe).map((key) => (
          <li key={key} className={styles.label}>
            <Label text={t(`recipes.labels.${key}`)} t={t} />
          </li>
        ))}
      </ul>
      {lowFodmapLabels(recipe.lowIn).length > 0 && (
        <p className={styles.detail}>{t("recipes.labels.lowFodmapNote")}</p>
      )}
    </>
  );
}
