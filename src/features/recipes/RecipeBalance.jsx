import { catalogue } from "../../data/catalogue/catalogue.js";
import {
  ADVICE,
  companions,
  missingGuidelines,
  recipeBrings,
} from "../../domain/recipes/nutrition.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

const { nutrition } = catalogue;
const MEAT_LIMIT = nutrition.guidelines.find((g) => g.id === "redMeat").maxG;

// What a serving brings, as texts: oily fish says fish too.
function broughtTexts(t, brings) {
  const shown = ADVICE.filter(
    (id) => brings[id] >= 1 && !(id === "fish" && brings.oilyFish >= 1),
  );
  if (!shown.includes("vegetables") && brings.fruitVegetables >= 1) {
    shown.unshift("fruitVegetables");
  }
  return shown.map((id) =>
    t("recipes.balance.portions", {
      name: t(`recipes.balance.guideline.${id}`),
      count: brings[id] ?? brings.fruitVegetables,
    }),
  );
}

// Names of guidelines, joined: fish asked for means one of them oily.
const names = (t, ids, fishKey) =>
  ids.map((id) =>
    t(`recipes.balance.guideline.${id === "fish" ? fishKey : id}`),
  );

const missingText = (t, ids) => names(t, ids, "fishWithOily").join(", ");

// What a companion brings: oily fish says fish too.
const companionText = (t, ids) =>
  names(
    t,
    ids.filter((id) => !(id === "fish" && ids.includes("oilyFish"))),
    "fish",
  ).join(", ");

function Companions({ recipe, byId, language }) {
  const { t } = useRecipeTexts();
  const others = projectRecipes(catalogue.recipes, language, []);
  const found = companions(recipe, others, byId, nutrition);
  return (
    <ul className={styles.list}>
      {found.map(({ recipe: other, brings }) => (
        <li key={other.id}>
          <a href={`#/recipes/${other.id}`}>{other.title}</a>
          {` : ${companionText(t, brings)}`}
        </li>
      ))}
    </ul>
  );
}

/**
 * What a serving brings toward a balanced week for adults (R11), and, when
 * the recipe is not enough alone, what to eat with it in the same week, with
 * recipes of the project that bring it. Never a medical opinion.
 * @param {{recipe: object, entries: object[]}} props The recipe, and every
 *   ingredient.
 */
export function RecipeBalance({ recipe, entries }) {
  const { t, byId, language } = useRecipeTexts(entries);
  const brings = recipeBrings(recipe, byId, nutrition);
  const brought = broughtTexts(t, brings);
  const missing = missingGuidelines(brings);
  return (
    <section aria-labelledby="recipe-balance">
      <h2 id="recipe-balance">{t("recipes.balance.title")}</h2>
      <p>
        {brought.length
          ? t("recipes.balance.brings", { list: brought.join(", ") })
          : t("recipes.balance.bringsNothing")}
      </p>
      {brings.redMeat > 0 && (
        <p>
          {t("recipes.balance.redMeat", {
            grams: brings.redMeat,
            limit: MEAT_LIMIT,
          })}
        </p>
      )}
      {missing.length > 0 && (
        <>
          <p>
            {t("recipes.balance.missing", { list: missingText(t, missing) })}
          </p>
          <Companions recipe={recipe} byId={byId} language={language} />
        </>
      )}
      <p className={styles.detail}>{t("recipes.balance.note")}</p>
    </section>
  );
}
