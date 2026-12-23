import { useTranslation } from "react-i18next";

import { Quantity } from "../Quantity.jsx";
import shopping from "../Shopping.module.css";
import styles from "./Drive.module.css";

const WAITING = ["todo", "inCart"];

function Outcome({ item }) {
  const { t } = useTranslation();
  const key = item.status === "taken" ? "received" : item.status;
  return (
    <span className={styles.state}>
      {t(`drive.outcome.${key}`, { name: item.replacement })}
    </span>
  );
}

function Actions({ item, onReceive, onUnavailable, onReset }) {
  const { t } = useTranslation();
  const button = (key, onClick) => (
    <button
      type="button"
      className={shopping.button}
      aria-label={t(`drive.${key}Named`, { name: item.label })}
      onClick={() => onClick(item)}
    >
      {t(`drive.${key}`)}
    </button>
  );
  if (!WAITING.includes(item.status)) {
    return <span className={styles.actions}>{button("reset", onReset)}</span>;
  }
  return (
    <span className={styles.actions}>
      {button("receive", onReceive)}
      {button("unavailable", onUnavailable)}
    </span>
  );
}

/**
 * Every article, to mark as received, missing or replaced (CRS-42).
 * @param {{items: object[], onReceive: (item: object) => void,
 *   onUnavailable: (item: object) => void,
 *   onReset: (item: object) => void}} props
 */
export function ReceptionItems({ items, ...actions }) {
  const { t } = useTranslation();
  return (
    <ul className={shopping.list} aria-label={t("shopping.items")}>
      {items.map((item) => (
        <li key={item.id} className={shopping.row}>
          <span className={shopping.name}>
            {item.label} <Quantity item={item} />
            {!WAITING.includes(item.status) && <Outcome item={item} />}
          </span>
          <Actions item={item} {...actions} />
        </li>
      ))}
    </ul>
  );
}
