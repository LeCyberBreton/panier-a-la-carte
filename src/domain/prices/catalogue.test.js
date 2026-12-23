import { describe, expect, it } from "vitest";

import { priceCatalogue, priceHistory } from "./catalogue.js";

const product = (id, label) => ({ id, label, byWeight: false });

const record = (productId, day, cents, storeId = "north", quantity = 12) => ({
  id: `${productId}-${day}`,
  productId,
  storeId,
  cents,
  discountCents: 0,
  quantity,
  unit: "piece",
  date: `2026-01-${day}T10:00:00.000Z`,
  createdAt: `2026-01-${day}T10:00:00.000Z`,
});

const records = [
  record("a", "01", 220),
  record("a", "02", 200, "south"),
  record("a", "03", 230),
  record("a", "04", 231),
  record("a", "05", 231),
];

const kinds = (history) => history.map(({ change }) => change.kind);

describe("price history", () => {
  it("compares with the former price of the same store (REF-31)", () => {
    const history = priceHistory(records, "a");
    expect(kinds(history)).toEqual([
      "same",
      "minor",
      "up",
      "firstHere",
      "first",
    ]);
    expect(history[2].change.percent).toBeCloseTo(4.5, 1);
  });

  it("lists only the prices of the chosen store (REF-32)", () => {
    const south = priceHistory(records, "a", { storeId: "south" });
    expect(south.map(({ record }) => record.cents)).toEqual([200]);
  });

  it("follows the threshold of the user", () => {
    const [, , up] = priceHistory(records, "a", { threshold: 5 });
    expect(up.change.kind).toBe("minor");
  });

  it("does not compare different measures (REF-05)", () => {
    const grams = { ...record("a", "06", 100), unit: "g" };
    const [latest] = priceHistory([...records, grams], "a");
    expect(latest.change.kind).toBe("incomparable");
  });
});

describe("products and prices", () => {
  const data = {
    products: [
      product("m", "Milk"),
      product("a", "Eggs"),
      product("b", "eggs "),
      product("none", "Salt"),
    ],
    records: [
      ...records,
      record("b", "06", 215, "south"),
      record("m", "02", 110),
    ],
  };

  it("groups the priced products by article (REF-30)", () => {
    const groups = priceCatalogue(data);
    expect(groups.map((group) => group.key)).toEqual(["eggs", "milk"]);
    expect(groups[0].entries.map((one) => one.product.id)).toEqual(["b", "a"]);
    expect(groups[0].entries[1].record.cents).toBe(231);
  });

  it("keeps only the products priced in the chosen store (REF-32)", () => {
    const groups = priceCatalogue(data, { storeId: "south" });
    expect(groups).toHaveLength(1);
    expect(groups[0].entries.map((one) => one.record.cents)).toEqual([
      215, 200,
    ]);
  });
});
