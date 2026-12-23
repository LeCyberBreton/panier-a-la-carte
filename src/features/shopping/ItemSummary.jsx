import { useTranslation } from "react-i18next";

import { CheapestNote } from "./CheapestNote.jsx";
import { MealsNote } from "./MealsNote.jsx";
import { WatchNote } from "./WatchNote.jsx";
import { Quantity } from "./Quantity.jsx";
import styles from "./Shopping.module.css";

/**
 * The label, quantity, store, meals and purchase state of an item.
 * @param {{item: object, storeName?: string, stores?: object[],
 *   known?: {products: object[], records: object[]}}} props The item, the store
 *   to name, and, to tell where it is cheapest, the stores and the prices noted.
 */
export function ItemSummary({ item, storeName, stores, known }) {
  const { t } = useTranslation();
  return (
    <span className={styles.name}>
      <span className={styles.itemLabel}>{item.label}</span>{" "}
      <Quantity item={item} />
      {storeName && <span className={styles.store}>{storeName}</span>}
      <MealsNote meals={item.meals} />
      <WatchNote names={known?.watched?.[item.ingredientId]} />
      {known && <CheapestNote item={item} stores={stores} known={known} />}
      {item.status !== "todo" && (
        <span className={styles.store}>
          {t(`status.${item.status}`, { name: item.replacement })}
        </span>
      )}
    </span>
  );
}
