import { useTranslation } from "react-i18next";

import styles from "./Shopping.module.css";

/**
 * The meals an item is for (CRS-05): short day and meal, no dish names
 * (S32).
 * @param {{meals: {date: string, meal: string}[]|undefined}} props The meals.
 */
export function MealsNote({ meals }) {
  const { t, i18n } = useTranslation();
  if (!meals || meals.length === 0) {
    return null;
  }
  const day = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    timeZone: "UTC",
    weekday: "short",
  });
  const words = meals.map(
    ({ date, meal }) =>
      `${day.format(new Date(`${date}T12:00:00Z`))} ${t(
        `recipes.meal.${meal}`,
      ).toLocaleLowerCase(i18n.resolvedLanguage)}`,
  );
  return (
    <span className={styles.store}>
      {t("shopping.forMeals", { meals: words.join(", ") })}
    </span>
  );
}
