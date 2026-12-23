import { lineOf } from "./runningTotal.js";

/**
 * How a line of the receipt compares with what was expected (PRX-21): the
 * same, charged several times, at another price, or missing from it.
 */
export const RECEIPT_MARKS = ["match", "repeated", "price", "absent"];

/**
 * The lines a receipt should hold: the items the checkout paid for, with
 * what each was expected to cost (PRX-20).
 * @param {object} checkout The checkout.
 * @param {object[]} items The items of its list.
 * @param {{products: object[], records: object[]}} known Every price noted.
 * @returns {{item: object, cents: number|null, state: string,
 *   record: object|null}[]}
 */
export function expectedLines(checkout, items, known) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return checkout.itemIds
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((item) => ({ item, ...lineOf(item, checkout.storeId, known) }));
}

/**
 * The part of the difference a mark explains, in whole cents: positive when
 * the receipt asks more than expected (2.4, anomalies).
 * @param {{cents: number|null}} line The line expected.
 * @param {{kind: string, times?: number, ticketCents?: number}} mark
 * @returns {number}
 */
export function markAmount(line, mark) {
  const expected = line.cents ?? 0;
  switch (mark?.kind) {
    case "repeated":
      return (Math.max(mark.times, 1) - 1) * expected;
    case "price":
      return mark.ticketCents - expected;
    case "absent":
      return -expected;
    default:
      return 0;
  }
}

/**
 * What the receipt check finds (PRX-23): each anomaly with its
 * amount, what they explain of the difference, and what is left. A price
 * given for a line without a known price explains the difference but is no
 * error of the store.
 * @param {{lines: object[], marks: Record<string, object>,
 *   extras: {id?: string, label: string, cents: number}[],
 *   difference: number}} check
 * @returns {{anomalies: {label: string, kind: string, amount: number,
 *   mark?: object, line?: object}[], explained: number, unexplained: number}}
 */
export function receiptFindings({ lines, marks, extras, difference }) {
  const anomalies = [];
  let explained = 0;
  for (const line of lines) {
    const mark = marks[line.item.id];
    const amount = markAmount(line, mark);
    explained += amount;
    if (amount !== 0 && line.cents !== null) {
      anomalies.push({
        label: line.item.label,
        kind: mark.kind,
        amount,
        mark,
        line,
      });
    }
  }
  for (const extra of extras) {
    explained += extra.cents;
    anomalies.push({
      id: extra.id,
      label: extra.label,
      kind: "extra",
      amount: extra.cents,
    });
  }
  return { anomalies, explained, unexplained: difference - explained };
}
