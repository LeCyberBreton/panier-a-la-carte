import { useTranslation } from "react-i18next";

import { runningTotal } from "../../../domain/prices/runningTotal.js";
import { splitByPurchase } from "../../../domain/shopping/purchase.js";
import { itemsForStore } from "../../../domain/shopping/storeFilter.js";
import { useList } from "../useList.js";
import { InStoreHeader } from "./InStoreHeader.jsx";
import styles from "./InStore.module.css";
import { StoreMenu } from "./StoreMenu.jsx";
import { Trip } from "./Trip.jsx";
import { showsTotal, TripTotal } from "./TripTotal.jsx";

// The price setting of the menu, where the device can keep it (ALG-03).
const entrySetting = (shopping, on, run) =>
  shopping.setPriceEntry
    ? { on, onChange: (next) => run(() => shopping.setPriceEntry(next)) }
    : null;

// The store of the trip, its items split by what was done, and the total.
function tripOf(value, storeId) {
  const store = value?.stores.find(({ id }) => id === storeId) ?? null;
  const items = value?.list
    ? itemsForStore(value.items, store, value.stores)
    : [];
  const total = runningTotal(items, storeId, {
    products: value?.products ?? [],
    records: value?.records ?? [],
  });
  return { store, split: splitByPurchase(items), total };
}

/**
 * A list used while shopping: aisle by aisle, with large boxes to tick.
 * @param {{shopping: object, listId: string, storeId: string|null,
 *   onFinished: (done: object) => void}} props The repositories, the list, the
 *   store of the trip, if one was chosen, and what to do once it is over.
 */
export function InStoreScreen({ shopping, listId, storeId, onFinished }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = useList(shopping, listId);
  const { store, split, total } = tripOf(value, storeId);
  const priceEntry = value?.priceEntry ?? true;

  const header = (
    <InStoreHeader
      listId={listId}
      title={[value?.list?.name, store?.name].filter(Boolean).join(" · ")}
      remaining={split.toTake.length}
      dealt={split.taken.length + split.notFound.length}
      total={total}
      showTotal={showsTotal(total, priceEntry)}
      menu={<StoreMenu priceEntry={entrySetting(shopping, priceEntry, run)} />}
    />
  );
  const totalLine = showsTotal(total, priceEntry) && (
    <TripTotal total={total} />
  );
  const trip = {
    ...{ listId, split, store, shopping, run },
    ...{ header, totalLine, onFinished },
  };

  return (
    <div className={styles.screen}>
      {!value?.list && header}
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !value.list && <p>{t("shopping.notFound")}</p>}
      {value?.list && <Trip {...trip} data={value} />}
    </div>
  );
}
