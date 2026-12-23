import { useTranslation } from "react-i18next";

import { priceTexts } from "./format.js";

/** @returns {{t: Function, texts: ReturnType<typeof priceTexts>}} */
export function usePriceTexts() {
  const { t, i18n } = useTranslation();
  return { t, texts: priceTexts(t, i18n.resolvedLanguage) };
}
