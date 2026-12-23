import { describe, expect, it } from "vitest";

import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-01T10:00:00.000Z";
const checkout = (extra = {}) => ({
  id: "c1",
  listId: "l1",
  storeId: "s1",
  date: "2026-12-01",
  itemIds: ["i1", "i2"],
  expectedCents: 364,
  missing: 0,
  estimated: 0,
  discountCents: 0,
  paidCents: 1019,
  receipt: null,
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const read = (record) =>
  parseBackup(JSON.stringify(buildBackup({ checkout: [record] }, time)));

describe("the checkouts in a backup (2.4)", () => {
  it("gives no receipt check to a checkout saved before it (DAT-10)", () => {
    const { receipt, ...older } = checkout();
    expect(receipt).toBeNull();
    expect(read(older).backup.tables.checkout).toEqual([checkout()]);
  });

  it("keeps a receipt check", () => {
    const receipt = {
      marks: {
        i1: { kind: "repeated", times: 2 },
        i2: { kind: "price", ticketCents: 299 },
      },
      extras: [{ id: "e1", label: "Batteries", cents: 490 }],
      checkedAt: time,
    };
    expect(
      read(checkout({ receipt })).backup.tables.checkout[0].receipt,
    ).toEqual(receipt);
  });

  it("refuses a mark it does not know", () => {
    const receipt = {
      marks: { i1: { kind: "lost" } },
      extras: [],
      checkedAt: time,
    };
    expect(read(checkout({ receipt })).ok).toBeFalsy();
  });
});
