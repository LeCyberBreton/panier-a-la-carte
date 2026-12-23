import { useState } from "react";
import { useTranslation } from "react-i18next";

import { isClockAhead } from "../../../domain/sharing/clock.js";
import { isInert } from "../../../domain/sharing/lines.js";
import { ApplyAll, Lines, Selection, Target } from "./PreviewParts.jsx";
import { previewPlan } from "./receiveFlow.js";
import styles from "./Receive.module.css";

/**
 * The received lines, to check one by one before anything changes (FUS-01 to
 * FUS-05).
 * @param {{preview: object, onChange: (change: object) => void,
 *   onMerge: () => void, onCancel: () => void}} props
 */
export function ReceivePreview({ preview, onChange, onMerge, onCancel }) {
  const { t } = useTranslation();
  const [now] = useState(() => new Date());
  const plan = previewPlan(preview, now.toISOString());
  const all = (on) =>
    onChange({
      checked: new Set(
        preview.lines.filter((l) => on && !isInert(l)).map((l) => l.id),
      ),
    });
  return (
    <div className={styles.section}>
      <h2>{preview.shared.list.name}</h2>
      {isClockAhead(preview.shared.exportedAt, now) && (
        <p className={styles.warning}>{t("receive.clockAhead")}</p>
      )}
      <Target preview={preview} onChange={onChange} />
      {preview.lines.length === 0 && <p>{t("receive.nothing")}</p>}
      <Selection onAll={all} />
      <ApplyAll preview={preview} onChange={onChange} />
      <Lines preview={preview} onChange={onChange} />
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          disabled={plan.isEmpty || plan.invalid}
          onClick={onMerge}
        >
          {t("receive.merge")}
        </button>
        <button type="button" className={styles.button} onClick={onCancel}>
          {t("receive.cancel")}
        </button>
      </div>
    </div>
  );
}
