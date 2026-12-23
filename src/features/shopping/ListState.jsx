import { useTranslation } from "react-i18next";

import styles from "./Shopping.module.css";

/**
 * Closes a list, or opens it again: nothing is lost, so no confirmation
 * (UX-02, CRS-50).
 * @param {{closed: boolean, onChange: () => void}} props Whether the list is
 *   closed, and how to switch.
 */
export function ListState({ closed, onChange }) {
  const { t } = useTranslation();
  return (
    <button type="button" className={styles.button} onClick={onChange}>
      {t(closed ? "shopping.reopen" : "shopping.close")}
    </button>
  );
}
