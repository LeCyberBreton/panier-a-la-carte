import { useTranslation } from "react-i18next";

import { CatalogueAbout } from "../features/ingredients/CatalogueAbout.jsx";
import { Card } from "../ui/components/Card.jsx";
import styles from "./App.module.css";

/**
 * What the application is, its licences, its sources and its version
 * (LIC-07, LIC-15), on its own screen of the household (P13).
 */
export function About() {
  const { t } = useTranslation();
  return (
    <Card className={styles.block}>
      <p>{t("app.name")}</p>
      <p>{t("app.tagline")}</p>
      <p>{t("app.status")}</p>
      <p>{t("app.licence")}</p>
      <p>
        <a href={`${import.meta.env.BASE_URL}licences.txt`}>
          {t("app.libraries")}
        </a>
      </p>
      <CatalogueAbout />
      <p className={styles.footer}>
        {t("app.version", { version: __APP_VERSION__ })}
      </p>
    </Card>
  );
}
