import { useTranslation } from "react-i18next";

import { completeOrder } from "../../domain/shopping/aisles.js";
import styles from "./Shopping.module.css";

function Arrow({ name, aisle, disabled, onClick }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className={styles.button}
      disabled={disabled}
      aria-label={t(`stores.${name}Named`, { name: t(`aisle.${aisle}`) })}
      onClick={onClick}
    >
      {t(`stores.${name}`)}
    </button>
  );
}

/**
 * The aisles of a store in the order they are walked, moved with buttons
 * (CRS-21, ACC-06).
 * @param {{store: object, onMove: (aisle: string, step: -1|1) => void}} props
 */
export function AisleOrder({ store, onMove }) {
  const { t } = useTranslation();
  const order = completeOrder(store.aisleOrder);
  return (
    <ol
      className={styles.list}
      aria-label={t("stores.orderOf", { name: store.name })}
    >
      {order.map((aisle, index) => (
        <li key={aisle} className={styles.row}>
          <span className={styles.name}>{t(`aisle.${aisle}`)}</span>
          <Arrow
            name="up"
            aisle={aisle}
            disabled={index === 0}
            onClick={() => onMove(aisle, -1)}
          />
          <Arrow
            name="down"
            aisle={aisle}
            disabled={index === order.length - 1}
            onClick={() => onMove(aisle, 1)}
          />
        </li>
      ))}
    </ol>
  );
}
