import { useTranslation } from "react-i18next";

import { toShownQuantity } from "../../domain/shopping/quantity.js";
import { countText } from "./shopUnits.js";
import styles from "./Shopping.module.css";

/**
 * The quantity of an item, if it has one, in the unit people use (LNG-03): as
 * it is counted in a shop when it can be (CRS-17), else its measure.
 * @param {{item: {quantity: number|null, unit: string|null}, weighed?:
 *   boolean}} props The item, and whether its weight is wanted all the same.
 */
export function Quantity({ item, weighed = false }) {
  const { t, i18n } = useTranslation();
  if (item.quantity === null) {
    return null;
  }
  const counted = weighed ? null : countText(item, i18n.resolvedLanguage);
  if (counted) {
    return <span className={styles.quantity}>{counted}</span>;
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
