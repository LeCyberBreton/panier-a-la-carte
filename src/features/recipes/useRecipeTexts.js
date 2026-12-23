import { useTranslation } from "react-i18next";

import { entryName } from "../../domain/ingredients/resolve.js";
import { SEASONS } from "../../domain/recipes/recipeRules.js";

/**
 * The texts of the recipe screens, in the language of the interface.
 * @param {object[]} [entries] The ingredients, to name the lines.
 * @returns {object} The translation function and the writers of names,
 *   choices and seasons.
 */
export function useRecipeTexts(entries = []) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  const ingredient = (id) => {
    const entry = byId.get(id);
    return entry
      ? entryName(entry, language)
      : t("recipes.sheet.unknownIngredient");
  };
  const list = (prefix, codes) =>
    codes.map((code) => t(`recipes.${prefix}.${code}`)).join(", ");
  const seasons = (codes) =>
    codes.length === SEASONS.length
      ? t("recipes.season.allYear")
      : list("season", codes);

  return { t, language, byId, ingredient, list, seasons };
}
