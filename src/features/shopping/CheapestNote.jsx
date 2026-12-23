import { cheapestStore } from "../../domain/prices/cheapest.js";
import { usePriceTexts } from "../prices/usePriceTexts.js";
import styles from "./Shopping.module.css";

/**
 * Tells where an item still to buy is cheapest among the prices known, as
 * information only (CRS-25).
 * @param {{item: object, stores: object[],
 *   known: {products: object[], records: object[]}}} props The item, the
 *   stores, and the products and prices noted.
 */
export function CheapestNote({ item, stores, known }) {
  const { t, texts } = usePriceTexts();
  const buying = item.status === "todo" || item.status === "inCart";
  const found = buying && cheapestStore(item.label, { ...known, stores });
  const store = found && stores.find(({ id }) => id === found.storeId);
  if (!store) {
    return null;
  }
  return (
    <span className={styles.store}>
      <span aria-hidden="true">{"ℹ "}</span>
      {t("shopping.cheapest", {
        store: store.name,
        price: texts.unit(found.record),
      })}
    </span>
  );
}
