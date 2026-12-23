import { useTranslation } from "react-i18next";

import { splitByPurchase } from "../../domain/shopping/purchase.js";
import { Progress } from "../../ui/components/Progress.jsx";
import styles from "./Shopping.module.css";

/**
 * What is left to buy on a list, in words and with a bar (SIM-04). `quiet`
 * only counts the items for as long as nothing was dealt with: there is no
 * progress to show yet.
 * @param {{items: object[], quiet?: boolean}} props The items of the list.
 */
export function ListProgress({ items, quiet = false }) {
  const { t } = useTranslation();
  if (items.length === 0) {
    return null;
  }
  const left = splitByPurchase(items).toTake.length;
  const done = items.length - left;
  if (quiet && done === 0) {
    return (
      <p className={styles.count}>
        {t("shopping.count", { count: items.length })}
      </p>
    );
  }
  return (
    <Progress
      status={
        left === 0
          ? t("shopping.allTaken")
          : t("shopping.left", { count: left })
      }
      detail={t("shopping.progress", { done, total: items.length })}
      done={done}
      total={items.length}
    />
  );
}
