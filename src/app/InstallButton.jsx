import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

import styles from "./InstallButton.module.css";

/**
 * Offers to install the app, only when the browser says it can.
 * @param {{install: import("./installStore.js").InstallStore}} props
 */
export function InstallButton({ install }) {
  const { t } = useTranslation();
  const canInstall = useSyncExternalStore(
    install.subscribe,
    install.getSnapshot,
  );

  if (!canInstall) return null;
  return (
    <button type="button" className={styles.button} onClick={install.prompt}>
      {t("install.button")}
    </button>
  );
}
