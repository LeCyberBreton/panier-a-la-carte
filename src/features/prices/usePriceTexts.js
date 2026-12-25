import { useTranslation } from "react-i18next";

import { countText } from "../shopping/shopUnits.js";
import { priceTexts } from "./format.js";

/**
 * @returns {{t: Function, texts: ReturnType<typeof priceTexts> &
 *   {item: (item: object) => string}}} The texts for amounts, and the quantity
 *   of an item, counted as in a shop if it can be (CRS-17).
 */
export function usePriceTexts() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const texts = priceTexts(t, language);
  const item = (one) =>
    countText(one, language) ?? texts.quantity(one.quantity, one.unit);
  return { t, texts: { ...texts, item } };
}
