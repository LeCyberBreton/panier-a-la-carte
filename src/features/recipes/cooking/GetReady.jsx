import { useState } from "react";

import { Button } from "../../../ui/components/Button.jsx";
import { ForMeals } from "../ForMeals.jsx";
import { LineQuantity } from "../LineQuantity.jsx";
import { useRecipeTexts } from "../useRecipeTexts.js";
import styles from "./Cooking.module.css";
import partsStyles from "./Parts.module.css";

function ToTake({ recipe, entries, people }) {
  const { t, ingredient } = useRecipeTexts(entries);
  const [taken, setTaken] = useState([]);
  const toggle = (id) =>
    setTaken(
      taken.includes(id)
        ? taken.filter((other) => other !== id)
        : [...taken, id],
    );
  return (
    <ul
      className={partsStyles.list}
      aria-label={t("recipes.sheet.ingredients")}
      data-tour="cooking-take"
    >
      {recipe.lines.map((line) => (
        <li key={line.ingredientId}>
          <label className={partsStyles.line}>
            <input
              type="checkbox"
              className={partsStyles.box}
              checked={taken.includes(line.ingredientId)}
              onChange={() => toggle(line.ingredientId)}
            />
            <strong>{ingredient(line.ingredientId)}</strong>
            <LineQuantity {...{ line, people }} servings={recipe.servings} />
          </label>
        </li>
      ))}
    </ul>
  );
}

/**
 * What to take out before the first step, for the people chosen. Ticking
 * helps to keep track; nothing asks for it, and nothing is saved.
 * @param {{recipe: object, entries: object[], amount: object,
 *   onStart: () => void}} props The recipe, the ingredients that name its
 *   lines, for how many it is made, and what goes to the first step.
 */
export function GetReady({ recipe, entries, amount, onStart }) {
  const { t } = useRecipeTexts();
  return (
    <>
      <div className={partsStyles.ready}>
        <h2 className={styles.big}>{t("recipes.cooking.ready")}</h2>
        <p>{t("recipes.cooking.forPeople", { count: amount.people })}</p>
        <ForMeals meals={amount.meals} />
        <ToTake {...{ recipe, entries }} people={amount.portions} />
      </div>
      <div className={styles.dock}>
        <Button
          variant="primary"
          className={styles.go}
          onClick={onStart}
          data-tour="cooking-begin"
        >
          {t("recipes.cooking.begin")}
        </Button>
      </div>
    </>
  );
}
