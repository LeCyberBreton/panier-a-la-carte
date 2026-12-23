import { useState } from "react";

import { receiptFindings } from "../../domain/prices/receipt.js";
import { DOUBLE_TAP_MS, useOnce } from "../../ui/useOnce.js";
import { draftOf, readMarks } from "./receiptDraft.js";

/** Keeps the check, then the prices read on the receipt (PRX-25, C6). */
async function keepReceipt({ checkout, lines, shopping, marks, extras }) {
  const receipt = { marks, extras, checkedAt: new Date().toISOString() };
  await shopping.checkouts.setReceipt(checkout.id, receipt);
  const priced = lines.filter(
    (line) => marks[line.item.id]?.kind === "price" && line.record,
  );
  for (const { item, record } of priced) {
    await shopping.prices.noteFromReceipt({
      productId: record.productId,
      storeId: checkout.storeId,
      cents: marks[item.id].ticketCents,
      quantity: record.quantity,
      unit: record.unit,
    });
  }
}

/**
 * The receipt check of a checkout (PRX-20 to PRX-25): what is typed for each
 * line and the extra lines, what they find, and the way to keep them, with
 * the prices read on the receipt as the last ones known (C6).
 * @param {{checkout: object, lines: object[], shopping: object,
 *   run: Function, field: (cents: number) => string}} options
 */
export function useReceiptCheck({ checkout, lines, shopping, run, field }) {
  const saved = checkout.receipt;
  const [draft, setDraft] = useState(() => draftOf(saved?.marks ?? {}, field));
  const [extras, setExtras] = useState(saved?.extras ?? []);
  const [tried, setTried] = useState(false);
  const [kept, setKept] = useState(false);
  const read = readMarks(draft);
  const difference =
    checkout.paidCents - (checkout.expectedCents - checkout.discountCents);
  const findings = receiptFindings({ lines, ...read, extras, difference });

  const setLine = (id, patch) => {
    setKept(false);
    setDraft((now) => ({
      ...now,
      [id]: { kind: "match", times: "2", ticket: "", ...now[id], ...patch },
    }));
  };
  const save = useOnce(async () => {
    setTried(true);
    if (Object.keys(read.wrong).length === 0) {
      setKept(
        await run(() =>
          keepReceipt({ checkout, lines, shopping, ...read, extras }),
        ),
      );
    }
  }, DOUBLE_TAP_MS);
  return {
    ...{ draft, setLine, extras, findings, difference, kept, save },
    setExtras: (next) => {
      setKept(false);
      setExtras(next);
    },
    wrong: tried ? read.wrong : {},
  };
}
