import { useIngredientTexts } from "../ingredients/ingredientTexts.js";

/**
 * Writes the name of a food in the language of the interface, or a word for
 * one gone from the catalogue.
 * @param {object[]} entries The ingredients.
 * @returns {(ingredientId: string) => string}
 */
export function useFoodName(entries) {
  const { t, name } = useIngredientTexts();
  return (id) => {
    const entry = entries.find((item) => item.id === id);
    return entry ? name(entry) : t("household.criteria.unknownIngredient");
  };
}
