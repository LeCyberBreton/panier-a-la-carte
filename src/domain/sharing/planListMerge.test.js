import { describe, expect, it } from "vitest";

import { compareLines } from "./lines.js";
import { planListMerge } from "./planListMerge.js";

const stamp = "2026-01-01T10:00:00.000Z";
const later = "2026-02-01T10:00:00.000Z";
const record = (id, extra = {}) => ({
  id,
  createdAt: stamp,
  updatedAt: stamp,
  deletedAt: null,
  ...extra,
});
const item = (id, extra = {}) =>
  record(id, {
    listId: "theirs",
    label: id,
    quantity: 300,
    unit: "g",
    status: "todo",
    replacement: null,
    priceRecordIds: [],
    purchaseUpdatedAt: null,
    storeId: null,
    ...extra,
  });

const priced = {
  items: [
    item("a", { priceRecordIds: ["p1"], storeId: "s1" }),
    item("b", { priceRecordIds: ["p2"] }),
  ],
  tables: {
    store: [record("s1", { name: "North shop" })],
    product: [record("m1", { label: "a" }), record("m2", { label: "b" })],
    priceRecord: [
      record("p1", { productId: "m1", storeId: "s1", cents: 230 }),
      record("p2", { productId: "m2", storeId: null, cents: 100 }),
    ],
  },
};
const shared = { tables: { ...priced.tables, shoppingItem: priced.items } };
const target = { id: "mine", name: "Week", isNew: false };
const run = (local, checked, extra = {}) =>
  planListMerge({
    lines: compareLines(local.shoppingItem ?? [], priced.items),
    checked: new Set(checked),
    shared,
    local,
    target,
    now: later,
    ...extra,
  });

describe("receiving a list", () => {
  it("writes the checked lines with what they mention", () => {
    const plan = run({}, ["a"]);
    expect(plan.tables.shoppingItem.writes).toMatchObject([
      { id: "a", listId: "mine" },
    ]);
    expect(plan.tables.priceRecord.writes.map(({ id }) => id)).toEqual(["p1"]);
    expect(plan.tables.product.writes.map(({ id }) => id)).toEqual(["m1"]);
    expect(plan.tables.store.writes.map(({ id }) => id)).toEqual(["s1"]);
    expect(plan.counts).toEqual({ new: 1 });
  });

  it("changes nothing for a line left alone, its prices included (FUS-02)", () => {
    const plan = run({}, []);
    expect(plan.isEmpty).toBe(true);
    expect(plan.tables).toEqual({});
  });

  it("does not write what is already held", () => {
    const local = {
      shoppingItem: [],
      store: [record("s1", { name: "North shop" })],
    };
    expect(run(local, ["a"]).tables.store).toBeUndefined();
  });

  it("creates the list that receives, when it is new", () => {
    const plan = run({}, ["b"], {
      target: { id: "fresh", name: "Shared", isNew: true },
    });
    expect(plan.tables.shoppingList.writes).toEqual([
      expect.objectContaining({ id: "fresh", name: "Shared", state: "open" }),
    ]);
    expect(plan.tables.shoppingItem.writes[0].listId).toBe("fresh");
  });

  it("creates no list when nothing is written", () => {
    const plan = run({}, [], {
      target: { id: "fresh", name: "Shared", isNew: true },
    });
    expect(plan.tables.shoppingList).toBeUndefined();
  });

  it("replaces a more recent local version when checked", () => {
    const local = {
      shoppingItem: [
        item("a", { listId: "mine", quantity: 999, updatedAt: later }),
      ],
    };
    const plan = run(local, ["a"]);
    expect(plan.tables.shoppingItem.writes[0]).toMatchObject({
      id: "a",
      quantity: 300,
      listId: "mine",
    });
    expect(plan.counts).toEqual({ kept: 1 });
  });
});
