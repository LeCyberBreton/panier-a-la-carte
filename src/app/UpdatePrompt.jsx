import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useRegisterSW } from "virtual:pwa-register/react";

import { Icon } from "../ui/Icon.jsx";
import { RefreshCw, TriangleAlert } from "../ui/icons/index.js";
import styles from "./UpdatePrompt.module.css";

/**
 * Registers offline support. Offers a new version without ever forcing it
 * (LIV-08), in a band at the top of the screen, where it is seen on any page;
 * says so the same way when offline support could not be set up.
 * @param {{inert?: boolean}} props Whether a tour runs: then only its card
 *   can be used.
 */
export function UpdatePrompt({ inert }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({ onRegisterError: () => setFailed(true) });

  // The live region stays in the page so that screen readers announce changes.
  return (
    <div role="status" className={styles.region} inert={inert}>
      {failed && (
        <p className={styles.band}>
          <Icon glyph={TriangleAlert} />
          {t("offline.failed")}
        </p>
      )}
      {needRefresh && (
        <div className={styles.band}>
          <Icon glyph={RefreshCw} />
          <p className={styles.message}>{t("update.message")}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.accept}
              onClick={() => updateServiceWorker()}
            >
              {t("update.accept")}
            </button>
            <button type="button" onClick={() => setNeedRefresh(false)}>
              {t("update.later")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
