import { useTranslation } from "react-i18next";

import { suggestedNames } from "../../domain/shopping/suggestions.js";
import styles from "./Suggestions.module.css";

/**
 * Foods of the catalogue to touch instead of typing their whole name (CRS-15).
 * Choosing one is never required: what is typed can be added as it is.
 * @param {{entries?: object[], text: string,
 *   onPick: (name: string) => void}} props The ingredients, what is typed and
 *   what to do with a chosen name.
 */
export function Suggestions({ entries = [], text, onPick }) {
  const { t, i18n } = useTranslation();
  const names = suggestedNames(entries, text, i18n.resolvedLanguage);
  if (names.length === 0) {
    return null;
  }
  return (
    <ul className={styles.list} aria-label={t("shopping.suggestions")}>
      {names.map((name) => (
        <li key={name}>
          <button
            type="button"
            className={styles.name}
            onClick={() => onPick(name)}
          >
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}
