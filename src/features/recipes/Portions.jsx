import { useState } from "react";

import { PEOPLE, scaledQuantity } from "../../domain/recipes/portions.js";
import { Card } from "../../ui/components/Card.jsx";
import { Stepper } from "../../ui/components/Stepper.jsx";
import cards from "./RecipeList.module.css";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// What the recipe takes for these people, each quantity in its unit.
function Lines({ recipe, entries, people }) {
  const { t, ingredient, language } = useRecipeTexts(entries);
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const quantityOf = ({ quantity }) =>
    scaledQuantity(quantity, recipe.servings, people);
  return (
    <ul className={styles.list} aria-label={t("recipes.sheet.ingredients")}>
      {recipe.lines.map((line) => (
        <li key={line.ingredientId} className={styles.line}>
          <span className={styles.name}>{ingredient(line.ingredientId)}</span>
          <span>
            {number.format(quantityOf(line))}{" "}
            {t(`units.${line.unit}`, { count: quantityOf(line) })}
            {line.optional && ` (${t("recipes.sheet.optional")})`}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * For how many people, with "−" and "+" (SIM-03), then what the recipe takes
 * for them: the quantities follow, from the servings it is written for.
 * @param {{recipe: object, entries: object[]}} props The recipe, and the
 *   ingredients that name its lines.
 */
export function Portions({ recipe, entries }) {
  const { t } = useRecipeTexts();
  const [people, setPeople] = useState(recipe.servings);
  return (
    <>
      <Card as="section" className={cards.block}>
        <h2>{t("recipes.sheet.forHowMany")}</h2>
        <Stepper
          lessLabel={t("recipes.sheet.lessPeople")}
          moreLabel={t("recipes.sheet.morePeople")}
          onLess={() => setPeople(people - 1)}
          onMore={() => setPeople(people + 1)}
          atLeast={people <= PEOPLE.least}
          atMost={people >= PEOPLE.most}
        >
          {t("recipes.sheet.people", { count: people })}
        </Stepper>
      </Card>
      <Card as="section" className={cards.block}>
        <h2>{t("recipes.sheet.ingredients")}</h2>
        <Lines recipe={recipe} entries={entries} people={people} />
      </Card>
    </>
  );
}
