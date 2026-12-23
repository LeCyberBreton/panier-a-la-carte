import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  backupFileName,
  backupTables,
  buildBackup,
} from "../../domain/backup/backupFormat.js";
import styles from "./Backup.module.css";
import { downloadText } from "./downloadText.js";

// The choice to keep the journal in the file, with what it holds (JRN-23, J3).
function JournalChoice({ checked, onChange }) {
  const { t } = useTranslation();
  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />{" "}
        {t("backup.export.journal")}
      </label>
      <p>{t("backup.export.journalWarning")}</p>
    </div>
  );
}

function Warning({ withJournal, onJournal, onConfirm, onCancel }) {
  const { t } = useTranslation();
  return (
    <div className={styles.panel}>
      <p>{t("backup.export.warning")}</p>
      <JournalChoice checked={withJournal} onChange={onJournal} />
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={onConfirm}>
          {t("backup.export.confirm")}
        </button>
        <button type="button" className={styles.button} onClick={onCancel}>
          {t("backup.cancel")}
        </button>
      </div>
    </div>
  );
}

function Result({ step, fileName }) {
  const { t } = useTranslation();
  return (
    <div role="status">
      {step === "done" && <p>{t("backup.export.done", { name: fileName })}</p>}
      {step === "failed" && <p>{t("backup.export.failed")}</p>}
    </div>
  );
}

// Downloads the file, with the journal or without it (J3), and gives its name.
async function saveBackup(backup, withJournal) {
  const now = new Date();
  const file = buildBackup(
    backupTables(await backup.readAll(), withJournal),
    now.toISOString(),
  );
  downloadText(backupFileName(now), JSON.stringify(file, null, 2));
  return backupFileName(now);
}

/**
 * Downloads all the data as a file, after warning that the file is sensitive
 * (JSN-32).
 * @param {{backup: {readAll: () => Promise<object>}}} props The repository.
 */
export function ExportSection({ backup }) {
  const { t } = useTranslation();
  const [step, setStep] = useState("idle");
  const [fileName, setFileName] = useState("");
  const [withJournal, setWithJournal] = useState(true); // J3

  async function download() {
    try {
      setFileName(await saveBackup(backup, withJournal));
      setStep("done");
    } catch {
      setStep("failed");
    }
  }

  return (
    <div className={styles.section} data-tour="backup-export-section">
      <h3>{t("backup.export.title")}</h3>
      <p>{t("backup.export.intro")}</p>
      {step === "asking" ? (
        <Warning
          withJournal={withJournal}
          onJournal={setWithJournal}
          onConfirm={download}
          onCancel={() => setStep("idle")}
        />
      ) : (
        <button
          type="button"
          className={styles.button}
          data-tour="backup-export"
          onClick={() => setStep("asking")}
        >
          {t("backup.export.button")}
        </button>
      )}
      <Result step={step} fileName={fileName} />
    </div>
  );
}
