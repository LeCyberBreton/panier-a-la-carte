import { useRecipeTexts } from "./useRecipeTexts.js";

/**
 * Says that a dish is cooked for more than one meal: its quantities count the
 * leftovers (MEN-24).
 * @param {{meals: number}} props How many meals it is cooked for.
 */
export function ForMeals({ meals }) {
  const { t } = useRecipeTexts();
  return meals > 1 ? (
    <p>{t("recipes.sheet.forMeals", { count: meals })}</p>
  ) : null;
}
