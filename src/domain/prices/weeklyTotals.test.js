import { describe, expect, it } from "vitest";

import { weeklyTotals } from "./weeklyTotals.js";

// Midday UTC stays on the same day in every time zone of Europe.
const at = (day) => `${day}T12:00:00.000Z`;
const checkout = (id, date, paidCents, storeId = "corner", itemIds = []) => ({
  id,
  date,
  paidCents,
  storeId,
  itemIds,
});
const record = (id, day, cents, storeId = "corner", discountCents = 0) => ({
  id,
  date: at(day),
  cents,
  discountCents,
  storeId,
});
const item = (id, priceRecordIds, extra = {}) => ({
  id,
  status: "taken",
  priceRecordIds,
  storeId: null,
  purchaseUpdatedAt: at("2026-12-09"),
  updatedAt: at("2026-12-01"),
  ...extra,
});
const all = { storeId: null };

describe("weeklyTotals (PRX-30 to PRX-33)", () => {
  it("adds the checkouts of each week, Monday to Sunday, and compares (C3)", () => {
    const checkouts = [
      checkout("a", "2026-11-30", 2000),
      checkout("b", "2026-12-06", 1500),
      checkout("c", "2026-12-07", 4000),
    ];
    const weeks = weeklyTotals({ checkouts, items: [], records: [] }, all);
    expect(weeks).toMatchObject([
      { monday: "2026-12-07", cents: 4000, change: 500 },
      { monday: "2026-11-30", cents: 3500, change: null },
    ]);
  });

  it("compares only with the week just before", () => {
    const checkouts = [
      checkout("a", "2026-11-23", 2000),
      checkout("b", "2026-12-07", 1500),
    ];
    const weeks = weeklyTotals({ checkouts, items: [], records: [] }, all);
    expect(weeks.map(({ change }) => change)).toEqual([null, null]);
  });

  it("counts the prices noted when no checkout covers the items (C8, PRX-32)", () => {
    const records = [
      record("r1", "2026-12-08", 300, "drive", 50),
      record("r2", "2026-12-08", 120),
    ];
    const items = [
      item("i1", ["r1"]),
      item("i2", ["r2"]),
      item("gone", [], { status: "todo" }),
    ];
    const checkouts = [checkout("c", "2026-12-08", 130, "corner", ["i2"])];
    const [week] = weeklyTotals({ checkouts, items, records }, all);
    expect(week).toMatchObject({
      cents: 380,
      paidCents: 130,
      notedCents: 250,
      missing: 0,
    });
  });

  it("marks a week partial when an item was taken without a price (PRX-33)", () => {
    const items = [item("i1", []), item("i2", [], { status: "replaced" })];
    const [week] = weeklyTotals({ checkouts: [], items, records: [] }, all);
    expect(week).toMatchObject({ monday: "2026-12-07", cents: 0, missing: 2 });
  });

  it("keeps only the purchases of the store looked at (PRX-31)", () => {
    const records = [record("r1", "2026-12-08", 300, "drive")];
    const checkouts = [
      checkout("a", "2026-12-08", 1000),
      checkout("b", "2026-12-08", 700, "market"),
    ];
    const data = { checkouts, items: [item("i1", ["r1"])], records };
    expect(weeklyTotals(data, { storeId: "corner" })).toMatchObject([
      { cents: 1000, notedCents: 0 },
    ]);
    expect(weeklyTotals(data, { storeId: "drive" })).toMatchObject([
      { cents: 300, paidCents: 0 },
    ]);
    expect(weeklyTotals(data, all)[0].cents).toBe(2000);
  });

  it("never drifts with decimal numbers", () => {
    const checkouts = Array.from({ length: 10 }, (_, k) =>
      checkout(`c${k}`, "2026-12-08", 10),
    );
    const [week] = weeklyTotals({ checkouts, items: [], records: [] }, all);
    expect(week.cents).toBe(100);
  });
});
