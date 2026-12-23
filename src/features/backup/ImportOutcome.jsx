import { useTranslation } from "react-i18next";

import styles from "./Backup.module.css";

/**
 * What came of an import: done, undone or refused with why, and the way to
 * undo the last one (JSN-25).
 * @param {{state: object, onUndo: () => void}} props The state of the import.
 */
export function ImportOutcome({ state, onUndo }) {
  const { t } = useTranslation();
  const { error } = state;
  return (
    <>
      <div role="status">
        {state.step === "done" && <p>{t("backup.done")}</p>}
        {state.step === "undone" && <p>{t("backup.undone")}</p>}
      </div>
      {state.step === "error" && (
        <p role="alert" className={styles.panel}>
          {t(`backup.error.${error.code}`, { detail: error.detail })}{" "}
          {t("backup.error.unchanged")}
        </p>
      )}
      {state.canUndo && (
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={onUndo}>
            {t("backup.undo")}
          </button>
        </div>
      )}
    </>
  );
}
