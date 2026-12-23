import { entryName } from "../../domain/ingredients/resolve.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";

/**
 * The saturated fat of the portion (FOY-18). An unknown content is named, never
 * counted as zero (FOY-30), and no ceiling is applied (FOY-31).
 * @param {{fat: object, entries: object[]}} props The result of the
 *   calculation and the ingredients, to name them.
 */
export function FatPanel({ fat, entries }) {
  const { t, grams, language } = useIngredientTexts();
  const names = new Map(entries.map((e) => [e.id, entryName(e, language)]));
  return (
    <section className={styles.verdict} aria-label={t("trial.fat.title")}>
      <h2>{t("trial.fat.title")}</h2>
      <p>
        {t(fat.complete ? "trial.fat.total" : "trial.fat.atLeast", {
          value: grams(fat.grams),
        })}
      </p>
      <ul>
        {fat.contributions.map(({ id, grams: value }) => (
          <li key={id}>
            {t("trial.fat.share", { name: names.get(id), value: grams(value) })}
          </li>
        ))}
        {fat.unknown.map(({ id, reason }) => (
          <li key={`${id}-${reason}`}>
            {t(`trial.fat.unknown.${reason}`, { name: names.get(id) })}
          </li>
        ))}
      </ul>
      <p className={styles.notice}>{t("trial.fat.noCeiling")}</p>
    </section>
  );
}
