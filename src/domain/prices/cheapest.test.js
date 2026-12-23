import { describe, expect, it } from "vitest";

import { cheapestStore } from "./cheapest.js";

const product = (id, label = "Flour") => ({ id, label });
const price = (id, productId, storeId, cents, date, extra = {}) => ({
  id,
  productId,
  storeId,
  cents,
  quantity: 1000,
  unit: "g",
  date,
  createdAt: date,
  ...extra,
});
const stores = [{ id: "north" }, { id: "south" }, { id: "east" }];

describe("the cheapest store known (CRS-25)", () => {
  it("names the store with the lowest price per kilo", () => {
    const records = [
      price("a", "p1", "north", 240, "2026-01-01"),
      price("b", "p1", "south", 190, "2026-01-02"),
    ];
    const found = cheapestStore(" FLOUR ", {
      products: [product("p1")],
      records,
      stores,
    });
    expect(found.storeId).toBe("south");
  });

  it("compares prices per measure, not per pack", () => {
    const records = [
      price("a", "p1", "north", 240, "2026-01-01"),
      price("b", "p2", "south", 150, "2026-01-02", { quantity: 500 }),
    ];
    const found = cheapestStore("Flour", {
      products: [product("p1"), product("p2")],
      records,
      stores,
    });
    // 1,50 € for 500 g is 3,00 € a kilo: dearer than 2,40 €.
    expect(found.storeId).toBe("north");
  });

  it("uses the latest price of each store", () => {
    const records = [
      price("a", "p1", "north", 100, "2026-01-01"),
      price("b", "p1", "north", 300, "2026-02-01"),
      price("c", "p1", "south", 200, "2026-01-15"),
    ];
    const found = cheapestStore("Flour", {
      products: [product("p1")],
      records,
      stores,
    });
    expect(found.storeId).toBe("south");
  });

  it("says nothing with one store only, or no store", () => {
    const one = [price("a", "p1", "north", 240, "2026-01-01")];
    const known = { products: [product("p1")], records: one, stores };
    expect(cheapestStore("Flour", known)).toBeNull();
    expect(cheapestStore("Rice", known)).toBeNull();
    const none = [price("b", "p1", null, 100, "2026-01-02"), ...one];
    expect(cheapestStore("Flour", { ...known, records: none })).toBeNull();
  });

  it("does not compare a price per kilo with a price per piece (REF-05)", () => {
    const records = [
      price("a", "p1", "north", 240, "2026-01-01"),
      price("b", "p2", "south", 20, "2026-01-02", {
        quantity: 1,
        unit: "piece",
      }),
    ];
    const known = { products: [product("p1"), product("p2")], records, stores };
    expect(cheapestStore("Flour", known)).toBeNull();
  });

  it("ignores a store that is no longer held", () => {
    const records = [
      price("a", "p1", "north", 240, "2026-01-01"),
      price("b", "p1", "gone", 100, "2026-01-02"),
    ];
    const known = { products: [product("p1")], records, stores };
    expect(cheapestStore("Flour", known)).toBeNull();
  });
});
