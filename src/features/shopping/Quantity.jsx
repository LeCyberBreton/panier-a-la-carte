import { useTranslation } from "react-i18next";

import { toShownQuantity } from "../../domain/shopping/quantity.js";
import styles from "./Shopping.module.css";

/**
 * The quantity of an item, if it has one, in the unit people use (LNG-03).
 * @param {{item: {quantity: number|null, unit: string|null}}} props
 */
export function Quantity({ item }) {
  const { t, i18n } = useTranslation();
  if (item.quantity === null) {
    return null;
  }
  const { value, unit } = toShownQuantity(item.quantity, item.unit);
  const number = new Intl.NumberFormat(i18n.resolvedLanguage, {
    maximumFractionDigits: 3,
  }).format(value);
  return (
    <span className={styles.quantity}>
      {t(`amount.${unit}`, { count: value, value: number })}
    </span>
  );
}
