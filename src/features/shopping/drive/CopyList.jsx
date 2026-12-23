import { useState } from "react";
import { useTranslation } from "react-i18next";

import controls from "../inStore/Controls.module.css";
import styles from "./Drive.module.css";

/**
 * Copies the list as text. When the browser refuses, the text is shown, ready
 * to be selected (CRS-40).
 * @param {{text: string}} props The text of the list.
 */
export function CopyList({ text }) {
  const { t } = useTranslation();
  const [result, setResult] = useState(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  };
  return (
    <>
      <button type="button" className={controls.primary} onClick={copy}>
        {t("drive.copy")}
      </button>
      <div role="status">
        {result === "copied" && <p>{t("drive.copied")}</p>}
      </div>
      {result === "failed" && (
        <>
          <p role="alert">{t("drive.copyFailed")}</p>
          <textarea
            readOnly
            className={styles.text}
            aria-label={t("drive.text")}
            value={text}
            onFocus={(event) => event.target.select()}
          />
        </>
      )}
    </>
  );
}
