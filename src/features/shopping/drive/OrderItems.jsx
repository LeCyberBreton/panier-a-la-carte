import { useTranslation } from "react-i18next";

import { Quantity } from "../Quantity.jsx";
import shopping from "../Shopping.module.css";
import styles from "./Drive.module.css";

/**
 * What is to order, each article to put in the basket on the site (CRS-41).
 * @param {{items: object[], onToggle: (item: object) => void}} props
 */
export function OrderItems({ items, onToggle }) {
  const { t } = useTranslation();
  if (items.length === 0) {
    return <p>{t("drive.nothing")}</p>;
  }
  return (
    <ul className={shopping.list} aria-label={t("shopping.items")}>
      {items.map((item) => {
        const inCart = item.status === "inCart";
        return (
          <li key={item.id} className={shopping.row}>
            <span className={shopping.name}>
              {item.label} <Quantity item={item} />
              {inCart && (
                <span className={styles.state}>{t("status.inCart")}</span>
              )}
            </span>
            <button
              type="button"
              className={shopping.button}
              aria-pressed={inCart}
              aria-label={t("drive.inCartNamed", { name: item.label })}
              onClick={() => onToggle(item)}
            >
              {t("drive.inCart")}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
