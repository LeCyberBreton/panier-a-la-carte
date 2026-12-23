import { addDays, localDate, mondayOf } from "../menus/dates.js";

const TAKEN = ["taken", "replaced"];

// The day, on this device, of a moment stored in UTC.
const dayOf = (iso) => localDate(new Date(iso));

// One week, filled as purchases come in.
const emptyWeek = (monday) => ({
  monday,
  cents: 0,
  paidCents: 0,
  notedCents: 0,
  missing: 0,
});

/**
 * The purchases of the taken items that no checkout covers (C8, PRX-32):
 * the prices noted for them, or nothing known.
 * @returns {{day: string, storeId: string|null, cents: number|null}[]}
 */
function notedPurchases(items, records, covered) {
  const byId = new Map(records.map((record) => [record.id, record]));
  return items
    .filter((item) => TAKEN.includes(item.status) && !covered.has(item.id))
    .map((item) => {
      const mine = (item.priceRecordIds ?? [])
        .map((id) => byId.get(id))
        .filter(Boolean);
      const last = mine.at(-1);
      if (!last) {
        const when = item.purchaseUpdatedAt ?? item.updatedAt;
        return { day: dayOf(when), storeId: item.storeId ?? null, cents: null };
      }
      const cents = mine.reduce((sum, r) => sum + r.cents - r.discountCents, 0);
      return { day: dayOf(last.date), storeId: last.storeId, cents };
    });
}

/**
 * What was spent each week (PRX-30 to PRX-33, C3, C8): the amounts paid at
 * the till, or else the prices noted for the items taken, flagged; a week
 * with items taken without a price is partial. Each week is compared with
 * the one before, when something was bought then.
 * @param {{checkouts: object[], items: object[], records: object[]}} data
 * @param {{storeId: string|null}} filter The store looked at, or all.
 * @returns {{monday: string, cents: number, paidCents: number,
 *   notedCents: number, missing: number, change: number|null}[]} The weeks
 *   with purchases, the latest first.
 */
export function weeklyTotals({ checkouts, items, records }, { storeId }) {
  const covered = new Set(checkouts.flatMap(({ itemIds }) => itemIds));
  const purchases = [
    ...checkouts.map((checkout) => ({ ...checkout, paid: true })),
    ...notedPurchases(items, records, covered),
  ];
  const weeks = new Map();
  for (const one of purchases) {
    if (storeId && one.storeId !== storeId) {
      continue;
    }
    const monday = mondayOf(one.paid ? one.date : one.day);
    const week = weeks.get(monday) ?? emptyWeek(monday);
    weeks.set(monday, week);
    if (one.paid) {
      week.paidCents += one.paidCents;
    } else if (one.cents === null) {
      week.missing += 1;
    } else {
      week.notedCents += one.cents;
    }
    week.cents = week.paidCents + week.notedCents;
  }
  return [...weeks.values()]
    .sort((a, b) => b.monday.localeCompare(a.monday))
    .map((week) => {
      const before = weeks.get(addDays(week.monday, -7));
      return { ...week, change: before ? week.cents - before.cents : null };
    });
}
