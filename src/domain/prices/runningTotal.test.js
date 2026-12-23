import { describe, expect, it } from "vitest";

import { runningTotal } from "./runningTotal.js";

const record = (id, productId, cents, extra = {}) => ({
  id,
  productId,
  storeId: "north",
  cents,
  discountCents: 0,
  quantity: 1,
  unit: "piece",
  date: "2026-12-01",
  createdAt: "2026-12-01T10:00:00.000Z",
  ...extra,
});
const item = (label, status, extra = {}) => ({
  id: label,
  label,
  status,
  quantity: null,
  unit: null,
  priceRecordIds: [],
  ...extra,
});
const products = [
  { id: "milk", label: "Milk" },
  { id: "eggs", label: "Eggs" },
  { id: "flour", label: "Flour" },
];

describe("the running total of a trip (PRX-01 to PRX-05)", () => {
  it("adds the prices noted, discount deducted, in whole cents", () => {
    const records = [
      record("r1", "milk", 115),
      record("r2", "eggs", 299, { discountCents: 50 }),
      record("r3", "flour", 10),
      record("r4", "flour", 20),
    ];
    const items = [
      item("Milk", "taken", { priceRecordIds: ["r1"] }),
      item("Eggs", "taken", { priceRecordIds: ["r2"] }),
      item("Flour", "taken", { priceRecordIds: ["r3", "r4"] }),
    ];
    expect(runningTotal(items, "north", { products, records })).toEqual({
      cents: 115 + 249 + 30,
      missing: 0,
      estimated: 0,
    });
  });

  it("counts only what is taken or replaced", () => {
    const records = [record("r1", "milk", 115)];
    const items = [
      item("Milk", "todo", { priceRecordIds: ["r1"] }),
      item("Eggs", "notFound"),
      item("Flour", "inCart"),
    ];
    expect(runningTotal(items, "north", { products, records })).toEqual({
      cents: 0,
      missing: 0,
      estimated: 0,
    });
  });

  it("says how many are missing a price: the total is partial", () => {
    const items = ["A", "B", "C"].map((label) => item(label, "taken"));
    expect(
      runningTotal(items, "north", { products, records: [] }).missing,
    ).toBe(3);
  });

  it("estimates with the last price of the same article in this store (C5)", () => {
    const records = [
      record("old", "milk", 100, { date: "2026-11-01" }),
      record("new", "milk", 120, { date: "2026-12-01", discountCents: 20 }),
      record("south", "milk", 90, { storeId: "south", date: "2026-12-05" }),
    ];
    const items = [item(" milk ", "taken")];
    expect(runningTotal(items, "north", { products, records })).toEqual({
      cents: 120,
      missing: 0,
      estimated: 1,
    });
    expect(runningTotal(items, null, { products, records }).missing).toBe(1);
  });

  it("brings the estimate to the quantity taken, rounded half up", () => {
    const records = [record("r", "flour", 189, { quantity: 1000, unit: "g" })];
    const items = [item("Flour", "taken", { quantity: 500, unit: "g" })];
    expect(runningTotal(items, "north", { products, records }).cents).toBe(95);
  });

  it("estimates a replaced item by what replaced it", () => {
    const records = [record("r", "eggs", 300)];
    const items = [item("Milk", "replaced", { replacement: "Eggs" })];
    expect(runningTotal(items, "north", { products, records }).cents).toBe(300);
  });
});
