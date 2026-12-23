import { useTranslation } from "react-i18next";

import styles from "./Shopping.module.css";

/**
 * What became of an item already dealt with: taken, not found, replaced.
 * @param {{item: {status: string, replacement?: string}}} props The item.
 */
export function StatusNote({ item }) {
  const { t } = useTranslation();
  if (item.status === "todo") {
    return null;
  }
  return (
    <span className={styles.store}>
      {t(`status.${item.status}`, { name: item.replacement })}
    </span>
  );
}
