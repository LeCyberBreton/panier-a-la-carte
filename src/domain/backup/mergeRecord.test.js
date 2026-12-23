import { describe, expect, it } from "vitest";

import { mergeRecord } from "./mergeRecord.js";
import { PURCHASE_GROUPS } from "./tableRules.js";

const day = (number) => `2026-02-0${number}T00:00:00.000Z`;
const item = (extra) => ({
  quantity: 1,
  status: "todo",
  replacement: null,
  updatedAt: day(1),
  purchaseUpdatedAt: null,
  deletedAt: null,
  ...extra,
});
const merge = (current, incoming) =>
  mergeRecord(current, incoming, PURCHASE_GROUPS.shoppingItem);

describe("mergeRecord, items (JSN-22)", () => {
  const checked = item({ status: "taken", purchaseUpdatedAt: day(2) });
  const edited = item({ quantity: 3, updatedAt: day(3) });
  const both = { quantity: 3, status: "taken", purchaseUpdatedAt: day(2) };

  it("keeps a check and a quantity change made apart", () => {
    expect(merge(checked, edited)).toMatchObject(both);
    expect(merge(edited, checked)).toMatchObject(both);
  });

  it("returns the current record when the file brings nothing", () => {
    const current = item({ status: "taken", purchaseUpdatedAt: day(2) });
    expect(merge(current, item())).toBe(current);
    expect(merge(current, { ...current })).toBe(current);
  });

  it("leaves a removed item alone", () => {
    const removed = item({ updatedAt: day(4), deletedAt: day(4) });
    expect(merge(removed, checked)).toBe(removed);
  });
});
