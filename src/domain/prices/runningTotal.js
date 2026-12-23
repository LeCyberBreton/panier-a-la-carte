import { itemKey } from "../shopping/itemKey.js";
import { recordsOf } from "./history.js";

const TAKEN = ["taken", "replaced"];

// The latest price of the same article in this store (L3), if one is known.
function lastInStore(label, storeId, { products, records }) {
  const wanted = itemKey(label);
  const found = products
    .filter((one) => itemKey(one.label) === wanted)
    .flatMap(({ id }) => recordsOf(records, id))
    .filter((record) => record.storeId === storeId);
  return found.reduce(
    (latest, one) =>
      !latest ||
      one.date > latest.date ||
      (one.date === latest.date && one.createdAt > latest.createdAt)
        ? one
        : latest,
    null,
  );
}

// The known price brought to the quantity taken, rounded to the cent, half up
// (PRX-05); before any discount, which may not come back.
function estimate(item, record) {
  const sameUnit = item.quantity && item.unit === record.unit;
  return sameUnit
    ? Math.round((record.cents * item.quantity) / record.quantity)
    : record.cents;
}

/**
 * What a taken item is expected to cost (PRX-01 to PRX-05): the prices noted
 * for it, discount deducted; or else the last price of the same article in
 * this store, as an estimate (C5); or else nothing known.
 * @param {object} item A taken or replaced item.
 * @param {string|null} storeId The store of the trip.
 * @param {{products: object[], records: object[]}} known Every price noted.
 * @returns {{cents: number|null, state: "noted"|"estimated"|"missing",
 *   record: object|null}} The amount in whole cents, how it is known, and the
 *   price it comes from.
 */
export function lineOf(item, storeId, known) {
  const mine = known.records.filter((record) =>
    (item.priceRecordIds ?? []).includes(record.id),
  );
  if (mine.length > 0) {
    const cents = mine.reduce((sum, r) => sum + r.cents - r.discountCents, 0);
    return { cents, state: "noted", record: mine.at(-1) };
  }
  const label = item.status === "replaced" ? item.replacement : item.label;
  const last = storeId && label ? lastInStore(label, storeId, known) : null;
  return last
    ? { cents: estimate(item, last), state: "estimated", record: last }
    : { cents: null, state: "missing", record: null };
}

/**
 * What the taken items cost so far (PRX-01 to PRX-05): the sum of their
 * lines, partial while some have no price (PRX-02), estimates counted
 * (PRX-03). All amounts are whole cents.
 * @param {object[]} items The items of the trip.
 * @param {string|null} storeId The store of the trip, if one was chosen.
 * @param {{products: object[], records: object[]}} known Every price noted.
 * @returns {{cents: number, missing: number, estimated: number}}
 */
export function runningTotal(items, storeId, known) {
  const total = { cents: 0, missing: 0, estimated: 0 };
  for (const item of items.filter(({ status }) => TAKEN.includes(status))) {
    const line = lineOf(item, storeId, known);
    total.cents += line.cents ?? 0;
    total.missing += line.state === "missing" ? 1 : 0;
    total.estimated += line.state === "estimated" ? 1 : 0;
  }
  return total;
}
