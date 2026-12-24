import { useTranslation } from "react-i18next";

import styles from "./LegalPage.module.css";

const NAMES = ["about", "legal", "privacy"];

/**
 * The links to the legal notice and the privacy page, at the end of every
 * screen but the in-store mode; "About" comes first on the page "More".
 * @param {{about?: boolean}} props Whether "About" is there too.
 */
export function LegalLinks({ about = false }) {
  const { t } = useTranslation();
  return (
    <nav className={styles.links} aria-label={t("legal.label")}>
      {NAMES.slice(about ? 0 : 1).map((name) => (
        <a key={name} href={`#/household/${name}`}>
          {t(`household.sections.${name}.title`)}
        </a>
      ))}
    </nav>
  );
}
