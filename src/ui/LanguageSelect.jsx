import { useId } from "react";
import { useTranslation } from "react-i18next";

import { LANGUAGES } from "../i18n/languages.js";
import styles from "./LanguageSelect.module.css";

/** Lets the user change the language of the interface at any time. */
export function LanguageSelect() {
  const { t, i18n } = useTranslation();
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{t("language.label")}</label>
      <select
        id={id}

        value={i18n.resolvedLanguage}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
      >
        {LANGUAGES.map(({ code, name }) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
