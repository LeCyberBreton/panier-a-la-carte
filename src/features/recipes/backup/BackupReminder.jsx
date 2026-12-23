import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { useRecipeBackup } from "./useRecipeBackup.js";

/**
 * Reminds to save the recipes when they were never saved, or not for more
 * than a week, unless the reminder is turned off (SAV-06).
 * @param {{settings: object|null}} props The settings repository.
 */
export function BackupReminder({ settings }) {
  const { t } = useRecipeTexts();
  const { due, lastAt } = useRecipeBackup(settings);
  if (!due) {
    return null;
  }
  return (
    <p className={styles.notice}>
      {t(lastAt ? "recipes.backup.remindOld" : "recipes.backup.remindNever")}{" "}
      <a href="#/recipes/backup">{t("recipes.backup.remindAction")}</a>
    </p>
  );
}
