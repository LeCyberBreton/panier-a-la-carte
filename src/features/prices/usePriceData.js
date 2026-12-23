import { useCallback } from "react";

import { useResource } from "../shopping/useResource.js";

/**
 * Reads everything the price screens show.
 * @param {{prices: object, stores: object, checkouts: object,
 *   items: object, priceThreshold: () => Promise<number>}} shopping The
 *   repositories.
 * @returns {ReturnType<typeof useResource>} The value holds `products`,
 *   `records`, `stores`, `threshold`, and the `checkouts` and `items` that
 *   make the weekly totals.
 */
export function usePriceData(shopping) {
  const load = useCallback(async () => {
    const [products, records, stores, threshold, checkouts, items] =
      await Promise.all([
        shopping.prices.products(),
        shopping.prices.records(),
        shopping.stores.all(),
        shopping.priceThreshold(),
        shopping.checkouts?.all() ?? [],
        shopping.items?.all?.() ?? [],
      ]);
    return { products, records, stores, threshold, checkouts, items };
  }, [shopping]);
  return useResource(load);
}
