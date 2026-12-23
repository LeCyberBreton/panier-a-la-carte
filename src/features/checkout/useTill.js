import { useState } from "react";

import { checkoutVerdict } from "../../domain/prices/checkout.js";
import { runningTotal } from "../../domain/prices/runningTotal.js";
import { useCheckout } from "./useCheckout.js";

/**
 * What the till knows and does: the total expected for the items to pay, the
 * amounts read, their verdict, and the checkout kept (2.4).
 * @param {{items: object[], data: object, store: object|null,
 *   shopping: object, listId: string, run: Function}} options
 */
export function useTill({ items, data, store, shopping, listId, run }) {
  const storeId = store?.id ?? null;
  const total = runningTotal(items, storeId, data);
  const [entry, setEntry] = useState(null);
  const checkout = useCheckout({ shopping, listId, storeId, run });
  const content = (amounts) => ({
    ...amounts,
    itemIds: items.map(({ id }) => id),
    expectedCents: total.cents,
    missing: total.missing,
    estimated: total.estimated,
  });
  const keep = () => checkout.save(content(entry.amounts));
  // Keeps the checkout, then opens the check of its receipt (2.4, step 4).
  const check = async () => {
    const done = await keep();
    if (done) {
      window.location.hash = `#/shopping/${listId}/receipt/${done.record.id}`;
    }
  };
  const read = async (amounts) => {
    const verdict = checkoutVerdict(content(amounts), data.tolerance);
    if (verdict.verdict === "ok") {
      await checkout.save(content(amounts));
    } else {
      setEntry({ amounts, verdict });
    }
  };
  return { total, entry, setEntry, checkout, read, keep, check };
}
