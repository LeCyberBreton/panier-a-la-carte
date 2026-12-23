import { useTranslation } from "react-i18next";

import { storeOf } from "../../domain/shopping/storeFilter.js";
import { AisleGroups } from "./AisleGroups.jsx";
import { ItemSummary } from "./ItemSummary.jsx";
import styles from "./Shopping.module.css";

/**
 * The items of a closed list: to read, not to change (CRS-50).
 * @param {{items: object[], stores: object[]}} props
 */
export function ClosedItems({ items, stores }) {
  const { t } = useTranslation();
  if (items.length === 0) {
    return <p>{t("shopping.closedEmpty")}</p>;
  }
  const row = (item) => (
    <li key={item.id} className={styles.row}>
      <ItemSummary item={item} storeName={storeOf(item, stores)?.name} />
    </li>
  );
  return <AisleGroups items={items} row={row} />;
}
