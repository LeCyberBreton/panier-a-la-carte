import { describe, expect, it } from "vitest";

import { AISLES, completeOrder, groupByAisle, moveAisle } from "./aisles.js";

describe("completeOrder", () => {
  it("starts with the default order", () => {
    expect(completeOrder()).toEqual(AISLES);
  });

  it("drops unknown and repeated aisles, and adds the missing ones", () => {
    const order = completeOrder(["drinks", "unknown", "drinks", "bakery"]);
    expect(order.slice(0, 2)).toEqual(["drinks", "bakery"]);
    expect([...order].sort()).toEqual([...AISLES].sort());
  });
});

describe("moveAisle", () => {
  it("swaps an aisle with its neighbour", () => {
    expect(moveAisle(AISLES, "bakery", -1).slice(0, 2)).toEqual([
      "bakery",
      "vegetables",
    ]);
    expect(moveAisle(AISLES, "vegetables", 1)[1]).toBe("vegetables");
  });

  it("changes nothing past the ends or for an unknown aisle", () => {
    expect(moveAisle(AISLES, "vegetables", -1)).toEqual(AISLES);
    expect(moveAisle(AISLES, "other", 1)).toEqual(AISLES);
    expect(moveAisle(AISLES, "unknown", 1)).toEqual(AISLES);
  });
});

describe("groupByAisle", () => {
  const items = [
    { id: "1", aisle: "drinks" },
    { id: "2", aisle: null },
    { id: "3", aisle: "bakery" },
    { id: "4" },
  ];

  it("puts items without aisle first, then follows the order (CRS-24)", () => {
    const groups = groupByAisle(items, ["drinks", "bakery"]);
    expect(groups.map(({ aisle }) => aisle)).toEqual([
      null,
      "drinks",
      "bakery",
    ]);
    expect(groups[0].items.map(({ id }) => id)).toEqual(["2", "4"]);
  });

  it("holds no empty group", () => {
    expect(groupByAisle([], AISLES)).toEqual([]);
  });
});
