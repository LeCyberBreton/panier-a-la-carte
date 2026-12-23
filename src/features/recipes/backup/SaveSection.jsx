import { useState } from "react";

import { Tick } from "../RecipeFields.jsx";
import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { saveRecipes } from "./saveRecipes.js";

function Last({ lastAt }) {
  const { t, language } = useRecipeTexts();
  if (!lastAt) {
    return <p>{t("recipes.backup.never")}</p>;
  }
  const date = new Date(lastAt).toLocaleDateString(language);
  return <p>{t("recipes.backup.last", { date })}</p>;
}

/**
 * Saves every recipe to a file in one gesture (SAV-01), says when it was
 * last done, and whether to be reminded each week (SAV-06).
 * @param {{backup: object, settings: object, state: object}} props The
 *   repositories, and what `useRecipeBackup` knows.
 */
export function SaveSection({ backup, settings, state }) {
  const { t, language } = useRecipeTexts();
  const [result, setResult] = useState(null);
  const save = async () => {
    try {
      setResult(await saveRecipes({ backup, settings, language }));
      await state.reload();
    } catch (error) {
      // Closing the share menu is no failure.
      setResult(error?.name === "AbortError" ? null : { how: "failed" });
    }
  };
  return (
    <section className={styles.form} aria-label={t("recipes.backup.save")}>
      <p>{t("recipes.backup.intro")}</p>
      <Last lastAt={state.lastAt} />
      <button type="button" className={styles.button} onClick={save}>
        {t("recipes.backup.save")}
      </button>
      <p role="status">
        {result && t(`recipes.backup.${result.how}`, { name: result.name })}
      </p>
      <Tick
        label={t("recipes.backup.reminder")}
        checked={state.reminder}
        onChange={state.setReminder}
      />
    </section>
  );
}
