import { useTranslation } from "react-i18next";

import styles from "./LegalPage.module.css";

/**
 * The links to the legal notice and the privacy page, at the end of every
 * screen but the in-store mode.
 */
export function LegalLinks() {
  const { t } = useTranslation();
  return (
    <nav className={styles.links} aria-label={t("legal.label")}>
      {["legal", "privacy"].map((name) => (
        <a key={name} href={`#/household/${name}`}>
          {t(`household.sections.${name}.title`)}
        </a>
      ))}
    </nav>
  );
}
