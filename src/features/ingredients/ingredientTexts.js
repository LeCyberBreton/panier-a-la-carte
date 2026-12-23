import { useTranslation } from "react-i18next";

import { entryName } from "../../domain/ingredients/resolve.js";

/** The states whose weight must be said: the others are weighed as bought. */
const WEIGHED = ["dry", "cooked", "canned"];

/**
 * The texts of the ingredient screens, in the language of the interface.
 * @returns {object} The translation function, the language and the writers
 *   of names, quantities, limits and groups.
 */
export function useIngredientTexts() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
  const grams = (value) => t("amount.g", { value: format.format(value) });

  const limit = (value) => {
    if (!value) {
      return t("ingredients.limit.unknown");
    }
    if (value.free) {
      return t("ingredients.limit.free");
    }
    return value.limitG === 0
      ? t("ingredients.limit.zero")
      : t("ingredients.limit.upTo", { quantity: grams(value.limitG) });
  };

  // What weight to type: before cooking, cooked, drained (3.12).
  const weighed = (entry) =>
    WEIGHED.includes(entry.state)
      ? t(`ingredients.weighed.${entry.state}`)
      : null;

  return {
    t,
    weighed,
    language,
    grams,
    limit,
    format,
    name: (entry) => entryName(entry, language),
    group: (subgroup) => t(`ingredients.subgroup.${subgroup}`),
  };
}
