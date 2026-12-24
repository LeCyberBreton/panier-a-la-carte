import { scaledQuantity } from "../../domain/recipes/portions.js";
import { useRecipeTexts } from "./useRecipeTexts.js";

/**
 * What a line of a recipe takes for these people, in its unit (SIM-03).
 * @param {{line: object, servings: number, people: number}} props The line,
 *   the servings the recipe is written for, and for how many it is made.
 */
export function LineQuantity({ line, servings, people }) {
  const { t, language } = useRecipeTexts();
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const quantity = scaledQuantity(line.quantity, servings, people);
  return (
    <span>
      {number.format(quantity)} {t(`units.${line.unit}`, { count: quantity })}
      {line.optional && ` (${t("recipes.sheet.optional")})`}
    </span>
  );
}
