import { useTranslation } from "react-i18next";

import styles from "./UpdatePrompt.module.css";

/**
 * Tells the user when the data cannot be kept, or soon cannot be (ARC-12).
 * @param {{unavailable: boolean, nearlyFull: boolean, saveFailed: boolean}} props
 */
export function StorageNotice({ unavailable, nearlyFull, saveFailed }) {
  const { t } = useTranslation();
  const messages = [
    unavailable && "storage.unavailable",
    nearlyFull && "storage.nearlyFull",
    saveFailed && !unavailable && "storage.saveFailed",
  ].filter(Boolean);

  // The live region stays in the page so that screen readers announce changes.
  return (
    <div role="status">
      {messages.map((key) => (
        <p key={key} className={styles.notice}>
          {t(key)}
        </p>
      ))}
    </div>
  );
}
