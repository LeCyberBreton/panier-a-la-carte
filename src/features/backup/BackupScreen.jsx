import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { planImport } from "../../domain/backup/planImport.js";
import { Fold } from "../../ui/components/Fold.jsx";
import styles from "./Backup.module.css";
import { ExportSection } from "./ExportSection.jsx";
import { ImportOutcome } from "./ImportOutcome.jsx";
import { ImportPreview } from "./ImportPreview.jsx";
import { ImportSection } from "./ImportSection.jsx";
import { useImport } from "./useImport.js";

/**
 * Saves all the data to a file and restores it from one (JSN-40, JSN-04).
 * @param {{backup: object, onDataChanged: () => Promise<void>,
 *   tourEntry?: import("react").ReactNode, touring?: boolean,
 *   titled?: boolean}} props The backup repository, what to do after a
 *   restore or an undo, the entry of the guided tour, whether the tour runs,
 *   which keeps the restore open, and whether to show the title: not when
 *   the screen has it already.
 */
export function BackupScreen(props) {
  const { backup, onDataChanged, tourEntry, touring } = props;
  const { t } = useTranslation();
  const flow = useImport(backup, onDataChanged);
  const { state } = flow;
  const plan = useMemo(
    () =>
      state.step === "preview"
        ? planImport(state.local, state.parsed.tables, state.mode)
        : null,
    [state],
  );

  return (
    <section className={styles.section}>
      {tourEntry}
      {props.titled !== false && <h2>{t("backup.title")}</h2>}
      <ExportSection backup={backup} />
      <Fold title={t("backup.import.title")} level={3} forceOpen={touring}>
        <ImportSection onFile={flow.checkFile} onText={flow.check} />
        {plan && (
          <ImportPreview
            exportedAt={state.parsed.exportedAt}
            plan={plan}
            mode={state.mode}
            onMode={flow.setMode}
            onApply={() => flow.apply(plan)}
            onCancel={flow.cancel}
          />
        )}
      </Fold>
      <ImportOutcome state={state} onUndo={flow.undo} />
    </section>
  );
}
