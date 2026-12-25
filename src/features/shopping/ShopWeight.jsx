import { useTranslation } from "react-i18next";

import { usePriceTexts } from "../prices/usePriceTexts.js";
import { countOf } from "./shopUnits.js";
import styles from "./Shopping.module.css";

/**
 * The weight behind an item shown as a number of pieces (CRS-17), for who
 * wants to weigh them.
 * @param {{item: object}} props The item.
 */
export function ShopWeight({ item }) {
  const { t } = useTranslation();
  const { texts } = usePriceTexts();
  if (countOf(item) === null) {
    return null;
  }
  const weight = texts.quantity(item.quantity, item.unit);
  return (
    <span className={styles.store}>{t("shopping.shopWeight", { weight })}</span>
  );
}
