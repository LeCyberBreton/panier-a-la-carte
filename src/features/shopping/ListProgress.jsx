import { useTranslation } from "react-i18next";

import { splitByPurchase } from "../../domain/shopping/purchase.js";
import { Progress } from "../../ui/components/Progress.jsx";

/**
 * What is left to buy on a list, in words and with a bar (SIM-04).
 * @param {{items: object[]}} props The items of the list.
 */
export function ListProgress({ items }) {
  const { t } = useTranslation();
  if (items.length === 0) {
    return null;
  }
  const left = splitByPurchase(items).toTake.length;
  const done = items.length - left;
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
