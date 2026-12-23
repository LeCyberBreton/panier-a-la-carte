import { describe, expect, it } from "vitest";

import { splitByPurchase } from "./purchase.js";

describe("splitByPurchase", () => {
  it("counts a replaced item as taken (CRS-36)", () => {
    const items = ["todo", "taken", "replaced", "notFound"].map((status) => ({
      status,
    }));
    const split = splitByPurchase(items);
    expect(split.toTake).toEqual([items[0]]);
    expect(split.taken).toEqual([items[1], items[2]]);
    expect(split.notFound).toEqual([items[3]]);
  });
});
