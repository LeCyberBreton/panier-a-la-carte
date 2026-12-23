import { MealsNote } from "./MealsNote.jsx";
import { Quantity } from "./Quantity.jsx";
import { StatusNote } from "./StatusNote.jsx";
import styles from "./Shopping.module.css";

/**
 * The label, quantity, store, meals and purchase state of an item to read.
 * @param {{item: object, storeName?: string}} props The item and the store to
 *   name.
 */
export function ItemSummary({ item, storeName }) {
  return (
    <span className={styles.name}>
      <span className={styles.itemLabel}>{item.label}</span>{" "}
      <Quantity item={item} />
      {storeName && <span className={styles.store}>{storeName}</span>}
      <MealsNote meals={item.meals} />
      <StatusNote item={item} />
    </span>
  );
}
