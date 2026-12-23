import { describe, expect, it } from "vitest";

import { priceAlerts } from "./alerts.js";
import { productsFor } from "./history.js";

const day = (number) => `2026-03-${String(number).padStart(2, "0")}T10:00:00Z`;
const product = (id, extra) => ({
  id,
  label: "Eggs",
  byWeight: false,
  ...extra,
});
const record = (id, productId, cents, date, extra) => ({
  id,
  productId,
  storeId: "a",
  cents,
  quantity: 12,
  unit: "piece",
  date: day(date),
  createdAt: day(date),
  ...extra,
});
const eggs = product("eggs");
const other = product("other");
const first = record("1", "eggs", 220, 1);

const codes = (price, records = [first], products = [eggs]) =>
  priceAlerts(price, { product: eggs, products, records }).map(
    (alert) => alert.code,
  );
const now = (cents, extra) => record("now", "eggs", cents, 20, extra);

describe("priceAlerts", () => {
  it("says a product without earlier price is new", () => {
    expect(codes(now(220), [])).toEqual(["new"]);
  });

  it("signals a rise or a fall from 1 % (REF-20)", () => {
    expect(codes(now(230))).toEqual(["up"]);
    expect(codes(now(210))).toEqual(["down"]);
    expect(codes(now(221))).toEqual([]);
  });

  it("compares within the same store only", () => {
    expect(codes(now(300, { storeId: "b" }))).toEqual([]);
  });

  it("asks to check a change of more than half", () => {
    expect(codes(now(2200))).toEqual(["up", "check"]);
  });

  it("signals a smaller package at the same price as a rise", () => {
    const flour = record("1", "eggs", 200, 1, { quantity: 1000, unit: "g" });
    const smaller = now(200, { quantity: 900, unit: "g" });
    expect(codes(smaller, [flour])).toEqual(["up", "format"]);
  });

  it("names a cheaper product of the same article", () => {
    const cheap = record("2", "other", 215, 2);
    expect(codes(now(220), [first, cheap], [eggs, other])).toEqual(["cheaper"]);
  });

  it("lists the product bought last first (REF-10)", () => {
    const records = [first, record("2", "other", 215, 2)];
    const found = productsFor(" eggs ", [eggs, other], records);
    expect(found.map((one) => one.product.id)).toEqual(["other", "eggs"]);
  });
});
