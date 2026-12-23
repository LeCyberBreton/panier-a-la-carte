import { useCallback } from "react";

import { catalogue } from "../../data/catalogue/catalogue.js";
import { resolveIngredients } from "../../domain/ingredients/resolve.js";
import { useResource } from "./useResource.js";

/**
 * Reads one list, its items, the stores and the prices.
 * @param {{lists: object, items: object, stores: object}} shopping The
 *   repositories.
 * @param {string} listId The list.
 * @returns {ReturnType<typeof useResource>} The value holds `list`, `items`,
 *   `stores`, `recurring`, `products`, `records`, `threshold`, `checkouts`,
 *   `tolerance`, `watched` (names, by ingredient), `pantry`, `priceEntry` and
 *   `ingredients`; `list` is missing when it does not exist.
 */
export function useList(shopping, listId) {
  const load = useCallback(async () => {
    const list = await shopping.lists.get(listId);
    const items = list ? await shopping.items.ofList(listId) : [];
    const [stores, recurring, products, records, threshold] = await Promise.all(
      [
        shopping.stores.all(),
        shopping.recurring.all(),
        shopping.prices.products(),
        shopping.prices.records(),
        shopping.priceThreshold(),
      ],
    );
    // Read by the store mode only; older fakes of the tests lack them.
    const checkouts = (await shopping.checkouts?.ofList(listId)) ?? [];
    const tolerance = (await shopping.checkoutTolerance?.()) ?? 100;
    // Whether ticking asks for the price (ALG-03).
    const priceEntry = (await shopping.priceEntry?.()) ?? true;
    // Who watches which food, to flag it (JRN-36).
    const watched = (await shopping.watched?.()) ?? {};
    // The foods always at home, left out of the lists (CRS-03).
    const pantry = await shopping.pantry?.();
    // Offered while an article is typed (CRS-15).
    const own = (await shopping.ownIngredients?.()) ?? [];
    const ingredients = resolveIngredients(catalogue, own);
    return {
      ingredients,
      ...{ list, items, stores, recurring, products, records, threshold },
      checkouts,
      tolerance,
      watched,
      pantry,
      priceEntry,
    };
  }, [shopping, listId]);
  return useResource(load);
}
