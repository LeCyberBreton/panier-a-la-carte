import { useTranslation } from "react-i18next";

import tourStyles from "../tours/Tours.module.css";
import styles from "./Recipes.module.css";

const LABELS = ["lowFodmap", "noPork", "noAlcohol", "homemade", "allergens"];

/**
 * A made-up sheet of a recipe, shown by the guided tour in its card instead
 * of a real one (VIS-05): the list stays behind, and nothing is saved. Its
 * texts are under "tours.recipes.preview".
 */
export function RecipeSheetPreview() {
  const { t } = useTranslation();
  const text = (key) => t(`tours.recipes.preview.${key}`);
  return (
    <section
      className={`${tourStyles.example} ${tourStyles.preview}`}
      aria-label={text("label")}
    >
      <p className={tourStyles.exampleLabel}>{t("tour.example")}</p>
      <h3>{text("title")}</h3>
      <p>{text("facts")}</p>
      <ul className={styles.labels}>
        {LABELS.map((key) => (
          <li key={key} className={styles.label}>
            {text(`labels.${key}`)}
          </li>
        ))}
      </ul>
      <p>{text("brings")}</p>
      <p>{text("missing")}</p>
    </section>
  );
}
