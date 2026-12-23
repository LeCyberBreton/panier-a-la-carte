import { useTranslation } from "react-i18next";

import controls from "../inStore/Controls.module.css";
import styles from "../Shopping.module.css";

/**
 * What the validation did, with the way to undo it (CRS-43).
 * @param {{created: object|null, onUndo: () => void}} props The list of what
 *   is missing, null when nothing was.
 */
export function Finished({ created, onUndo }) {
  const { t } = useTranslation();
  return (
    <div role="status">
      <p>{t("drive.finished")}</p>
      {created ? (
        <a className={styles.enter} href={`#/shopping/${created.id}`}>
          {t("drive.openMissing", { name: created.name })}
        </a>
      ) : (
        <p>{t("drive.noMissing")}</p>
      )}
      <button type="button" className={controls.secondary} onClick={onUndo}>
        {t("drive.undoFinish")}
      </button>
    </div>
  );
}
