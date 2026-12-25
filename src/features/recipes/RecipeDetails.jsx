import { Card } from "../../ui/components/Card.jsx";
import { Portions } from "./Portions.jsx";
import cards from "./RecipeList.module.css";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// Between the parts of a summary, in every language.
const SEPARATOR = " · ";

function Facts({ recipe, entries }) {
  const { t, ingredient, list, seasons } = useRecipeTexts(entries);
  const yes = (flag) => t(`recipes.sheet.${flag ? "yes" : "no"}`);
  const facts = [
    ["main", ingredient(recipe.mainIngredientId)],
    ["meals", list("meal", recipe.meals)],
    ["seasons", seasons(recipe.seasons)],
    [
      "equipment",
      recipe.equipment.length
        ? list("equipment", recipe.equipment)
        : t("recipes.sheet.noEquipment"),
    ],
    ["cost", t(`recipes.cost.${recipe.cost ?? "none"}`)],
    ["portable", yes(recipe.portable)],
    ["source", t(`recipes.source.${recipe.source}`)],
    ["shareable", yes(recipe.shareable)],
    ["language", t(`recipes.language.${recipe.language}`)],
  ];
  return (
    <dl className={styles.facts}>
      {facts.map(([key, value]) => (
        <div key={key}>
          <dt>{t(`recipes.sheet.${key}`)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * What a recipe says: times, for how many, ingredients, steps and the rest (2.7).
 * @param {{recipe: object, entries: object[], amount: object,
 *   onPeople: (people: number) => void,
 *   children?: import("react").ReactNode}} props The recipe, the ingredients
 *   that name its lines, for how many it is made, how to change it, and what
 *   comes after the steps.
 */
export function RecipeDetails({ recipe, entries, amount, onPeople, children }) {
  const { t } = useRecipeTexts();
  const summary = [
    t("recipes.sheet.times", {
      prep: recipe.prepMinutes,
      cook: recipe.cookMinutes,
    }),
    recipe.restMinutes !== null &&
      t("recipes.sheet.rest", { rest: recipe.restMinutes }),
  ];
  return (
    <>
      <p className={cards.summary}>{summary.filter(Boolean).join(SEPARATOR)}</p>
      <Portions {...{ recipe, entries, amount, onPeople }} />
      {recipe.steps && (
        <Card as="section" className={cards.block}>
          <h2>{t("recipes.sheet.steps")}</h2>
          <p className={styles.steps}>{recipe.steps}</p>
        </Card>
      )}
      {children}
      <Card as="section" className={cards.block}>
        <h2>{t("recipes.sheet.more")}</h2>
        <Facts recipe={recipe} entries={entries} />
      </Card>
    </>
  );
}
