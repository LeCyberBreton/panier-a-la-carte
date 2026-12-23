import { useState } from "react";

import { storeOf } from "../../../domain/shopping/storeFilter.js";

/**
 * Which panel is open during a trip, and the store of the prices typed.
 * @param {{items: object[], stores: object[], store: object|null}} trip The
 *   items, the stores and the store of the trip, if one was chosen.
 */
export function useTripSheets({ items, stores, store }) {
  const [priced, setPriced] = useState(null);
  const [askedId, setAskedId] = useState(null);
  // The store chosen for a price is kept for the following ones (REF-17).
  const [chosenStore, setChosenStore] = useState(null);
  const find = (id) => items.find((item) => item.id === id);
  const item = find(priced?.id);

  const priceStore =
    store?.id ?? chosenStore ?? (item && storeOf(item, stores)?.id) ?? null;

  return {
    price: item && { item, productId: priced.productId },
    openPrice: ({ id }, productId) => setPriced({ id, productId }),
    closePrice: () => setPriced(null),
    asked: find(askedId),
    ask: ({ id }) => setAskedId(id),
    closeAsked: () => setAskedId(null),
    priceStore: priceStore || null,
    setStore: setChosenStore,
  };
}
