import { describe, expect, it } from "vitest";

import { expectedLines, markAmount, receiptFindings } from "./receipt.js";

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
const item = (id, label, priceRecordIds = []) => ({
  id,
  label,
  status: "taken",
  quantity: null,
  unit: null,
  priceRecordIds,
});
const products = [
  { id: "milk", label: "Milk" },
  { id: "yog", label: "Yoghurts" },
];
const records = [record("r1", "milk", 115), record("r2", "yog", 249)];
const items = [
  item("a", "Milk", ["r1"]),
  item("b", "Yoghurts", ["r2"]),
  item("c", "Bread"),
];
const checkout = { storeId: "north", itemIds: ["a", "b", "c"] };
const lines = expectedLines(checkout, items, { products, records });
const line = (id) => lines.find(({ item: { id: other } }) => other === id);

describe("the lines a receipt should hold (PRX-20)", () => {
  it("lists the items paid for, with their expected price", () => {
    expect(lines.map(({ item: { label }, cents }) => [label, cents])).toEqual([
      ["Milk", 115],
      ["Yoghurts", 249],
      ["Bread", null],
    ]);
  });
});

describe("what a mark explains (PRX-21)", () => {
  it("counts an item charged twice: milk at 1.15, 1.15 too much", () => {
    expect(markAmount(line("a"), { kind: "repeated", times: 2 })).toBe(115);
  });

  it("counts a wrong label: 2.49 on the shelf, 2.99 charged", () => {
    expect(markAmount(line("b"), { kind: "price", ticketCents: 299 })).toBe(50);
  });

  it("counts a line missing from the receipt, and nothing for a match", () => {
    expect(markAmount(line("a"), { kind: "absent" })).toBe(-115);
    expect(markAmount(line("a"), { kind: "match" })).toBe(0);
    expect(markAmount(line("a"), undefined)).toBe(0);
  });
});

describe("what the check finds (PRX-22, PRX-23)", () => {
  it("lists the anomalies, what they explain and what is left", () => {
    const found = receiptFindings({
      lines,
      marks: {
        a: { kind: "repeated", times: 2 },
        b: { kind: "price", ticketCents: 299 },
        c: { kind: "price", ticketCents: 120 },
      },
      extras: [{ label: "Batteries", cents: 490 }],
      difference: 115 + 50 + 120 + 490 + 30,
    });
    expect(found.anomalies.map(({ label, amount }) => [label, amount])).toEqual(
      [
        ["Milk", 115],
        ["Yoghurts", 50],
        ["Batteries", 490],
      ],
    );
    // A price unknown until the receipt explains the difference, no claim.
    expect(found.explained).toBe(115 + 50 + 120 + 490);
    expect(found.unexplained).toBe(30);
  });
});
