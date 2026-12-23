import { useState } from "react";
import { useTranslation } from "react-i18next";

import { shareCapabilities } from "./capabilities.js";
import { createSender } from "./sendList.js";
import { Card } from "../../ui/components/Card.jsx";
import styles from "./Sharing.module.css";

const WAYS = [
  { way: "download", shown: () => true },
  { way: "share", shown: (can) => can.shareFile },
  { way: "copy", shown: (can) => can.copy },
];

/**
 * Sends a list to another phone: as a file, through the share menu or as a
 * text to paste (JSN-01, JSN-02, JSN-07).
 * @param {{sharing: object, listId: string}} props The repository of shared
 *   lists and the list.
 */
export function ShareList({ sharing, listId }) {
  const { t } = useTranslation();
  const [result, setResult] = useState(null);
  const sender = createSender(sharing, listId);
  const can = shareCapabilities();

  const send = async (way) => {
    try {
      const name = await sender[way]();
      setResult({ way, name });
    } catch (error) {
      // Closing the share menu is not a failure.
      setResult(error?.name === "AbortError" ? null : { way: "failed" });
    }
  };
  return (
    <Card as="section" className={styles.section} aria-label={t("share.title")}>
      <h2 className={styles.title}>{t("share.title")}</h2>
      <p>{t("share.intro")}</p>
      <div className={styles.actions}>
        {WAYS.filter(({ shown }) => shown(can)).map(({ way }) => (
          <button
            key={way}
            type="button"
            className={styles.button}
            onClick={() => send(way)}
          >
            {t(`share.${way}`)}
          </button>
        ))}
      </div>
      <div role="status">
        {result && (
          <p>{t(`share.done.${result.way}`, { name: result.name })}</p>
        )}
      </div>
    </Card>
  );
}
