import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import english from "./en/common.json";
import french from "./fr/common.json";
import { frenchSpaces } from "./frenchSpaces.js";

/**
 * Creates a translation instance with every text bundled, so that changing
 * the language works offline.
 * @param {string} language Code of the language to start with.
 * @returns {import("i18next").i18n} A ready-to-use instance.
 */
export function createI18n(language) {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources: {
      fr: { common: frenchSpaces(french) },
      en: { common: english },
    },
    defaultNS: "common",
    lng: language,
    fallbackLng: "en",
    initAsync: false,
    // React already escapes the values it renders.
    interpolation: { escapeValue: false },
  });
  return instance;
}
