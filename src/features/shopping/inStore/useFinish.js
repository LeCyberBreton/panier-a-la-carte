import { useTranslation } from "react-i18next";

import { today } from "../../../domain/menus/today.js";
import {
  checkoutVerdict,
  expectedOf,
  unpaidItems,
} from "../../../domain/prices/checkout.js";
import { useOnce } from "../../../ui/useOnce.js";
import { finishTrip } from "./finishTrip.js";

/**
 * Ends the trip, then goes to the home page, which says it is done (C7).
 * @param {{shopping: object, listId: string, store: object|null,
 *   split: object, data: object, onFinished: (done: object) => void,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} trip
 * @returns {(choice?: {keep?: boolean, paidCents?: number|null}) =>
 *   Promise<void>} Ends it: whether what is left is kept, and what was paid.
 */
export function useFinish(trip) {
  const { shopping, listId, store, split, data, onFinished, run } = trip;
  const { t } = useTranslation();
  const storeId = store?.id ?? null;

  return useOnce(async ({ keep = true, paidCents = null } = {}) => {
    const paid = unpaidItems(split.taken, data.checkouts);
    const checkout =
      paidCents === null
        ? null
        : { ...expectedOf(paid, storeId, data), paidCents, discountCents: 0 };
    const name = t("drive.missingName", { name: data.list.name });
    let done = null;
    const kept = await run(async () => {
      done = await finishTrip(shopping, {
        ...{ listId, storeId, split, keep, name, checkout },
      });
    });
    if (kept) {
      const verdict = checkout && checkoutVerdict(checkout, data.tolerance);
      onFinished({
        ...{ ...done, listId, storeId, verdict },
        count: split.taken.length,
        day: today(),
      });
      window.location.hash = "#/home";
    }
  });
}
