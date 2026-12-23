import { useTranslation } from "react-i18next";

import styles from "./Shopping.module.css";

/**
 * Flags an item that someone keeps "to watch" (JRN-36): who, and nothing else.
 * It excludes nothing.
 * @param {{names: string[]|undefined}} props The people who watch the food.
 */
export function WatchNote({ names }) {
  const { t } = useTranslation();
  if (!names || names.length === 0) {
    return null;
  }
  return (
    <span className={styles.store}>
      {t("shopping.watch", { names: names.join(", ") })}
    </span>
  );
}
