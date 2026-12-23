import { useMemo } from "react";

import {
  parseRecipeBackup,
  planRecipeImport,
} from "../../../domain/backup/recipeBackupFile.js";
import { ImportOutcome } from "../../backup/ImportOutcome.jsx";
import { ImportPreview } from "../../backup/ImportPreview.jsx";
import { ImportSection } from "../../backup/ImportSection.jsx";
import { useImport } from "../../backup/useImport.js";
import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { SaveSection } from "./SaveSection.jsx";
import { useRecipeBackup } from "./useRecipeBackup.js";
import { BackLink } from "../../../ui/components/BackLink.jsx";

// The recipe screens read the database again when they open.
const nothing = async () => {};

function Restore({ backup }) {
  const { t } = useRecipeTexts();
  const flow = useImport(backup, nothing, parseRecipeBackup);
  const { state } = flow;
  const plan = useMemo(
    () =>
      state.step === "preview"
        ? planRecipeImport(state.local, state.parsed.tables, state.mode)
        : null,
    [state],
  );
  return (
    <section className={styles.form} aria-label={t("recipes.backup.restore")}>
      <h2>{t("recipes.backup.restore")}</h2>
      <p>{t("recipes.backup.restoreIntro")}</p>
      <ImportSection onFile={flow.checkFile} onText={flow.check} />
      {plan && (
        <ImportPreview
          prefix="recipes.backup"
          exportedAt={state.parsed.exportedAt}
          plan={plan}
          mode={state.mode}
          onMode={flow.setMode}
          onApply={() => flow.apply(plan)}
          onCancel={flow.cancel}
        />
      )}
      <ImportOutcome state={state} onUndo={flow.undo} />
    </section>
  );
}

/**
 * The backup of the recipes alone (3.9): a dated file in one gesture, and
 * its restore, checked, merged or replacing, with a preview and an undo.
 * @param {{backup: object, settings: object}} props The repositories.
 */
export function RecipeBackupScreen({ backup, settings }) {
  const { t } = useRecipeTexts();
  const state = useRecipeBackup(settings);
  return (
    <>
      <BackLink href="#/recipes">{t("recipes.back")}</BackLink>
      <h1>{t("recipes.backup.title")}</h1>
      <SaveSection backup={backup} settings={settings} state={state} />
      <Restore backup={backup} />
    </>
  );
}
