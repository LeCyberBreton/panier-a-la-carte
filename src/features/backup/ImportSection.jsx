import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import styles from "./Backup.module.css";

function FileField({ onFile }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <p>
      <label htmlFor={id} className={styles.label}>
        {t("backup.import.file")}
      </label>
      <input
        id={id}
        type="file"
        accept=".json,.txt,text/plain,application/json"
        className={styles.field}
        onChange={(event) => {
          const [file] = event.target.files;
          // Lets the user pick the same file again after a refusal.
          event.target.value = "";
          if (file) {
            onFile(file);
          }
        }}
      />
    </p>
  );
}

/**
 * Takes the backup from a file or from pasted text (JSN-04, JSN-05).
 * @param {{onFile: (file: File) => void, onText: (text: string) => void}} props
 */
export function ImportSection({ onFile, onText }) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const id = useId();

  return (
    <div data-tour="backup-import">
      <FileField onFile={onFile} />
      <p>
        <label htmlFor={id} className={styles.label}>
          {t("backup.import.paste")}
        </label>
        <textarea
          id={id}
          rows={4}
          value={text}
          className={styles.field}
          onChange={(event) => setText(event.target.value)}
        />
      </p>
      <button
        type="button"
        className={styles.button}
        disabled={text.trim() === ""}
        onClick={() => onText(text)}
      >
        {t("backup.import.check")}
      </button>
    </div>
  );
}
