import { describe, expect, it } from "vitest";

import { shopCount, weightOfCount } from "./shopCount.js";

const ONION = { weightG: 110 };
const asked = (quantity, fields) => ({
  ...{ quantity, unit: "g", weekQuantity: quantity, contributions: [] },
  ...fields,
});

describe("count of pieces in the shop (CRS-17)", () => {
  it("takes enough pieces for the weight, at least one", () => {
    expect(shopCount(asked(5), ONION)).toBe(1);
    expect(shopCount(asked(75), ONION)).toBe(1);
    expect(shopCount(asked(200), ONION)).toBe(2);
    expect(shopCount(asked(300), ONION)).toBe(3);
  });

  it("takes no other piece for a few grams more", () => {
    expect(shopCount(asked(120), ONION)).toBe(1);
    expect(shopCount(asked(130), ONION)).toBe(2);
  });

  it("weighs what is too much to count", () => {
    expect(shopCount(asked(1100), ONION)).toBe(10);
    expect(shopCount(asked(1200), ONION)).toBeNull();
  });

  it("keeps the weight of a food without a usual weight", () => {
    expect(shopCount(asked(75), null)).toBeNull();
    expect(shopCount(asked(75), undefined)).toBeNull();
  });

  it("keeps what the user typed, and an item without a quantity", () => {
    expect(shopCount(asked(500, { weekQuantity: null }), ONION)).toBeNull();
    expect(shopCount(asked(500, { weekQuantity: 75 }), ONION)).toBeNull();
    expect(shopCount(asked(null, { unit: null }), ONION)).toBeNull();
    expect(shopCount(asked(2, { unit: "piece" }), ONION)).toBeNull();
  });

  it("counts a number of pieces chosen since, and a merged item", () => {
    expect(shopCount(asked(330, { weekQuantity: 75 }), ONION)).toBe(3);
    // Chosen by hand, any number stays a number.
    expect(shopCount(asked(1320, { weekQuantity: 75 }), ONION)).toBe(12);
    const merged = { weekQuantity: 75, contributions: [{}] };
    expect(shopCount(asked(150, merged), ONION)).toBe(2);
  });

  it("gives back the count it stored as a weight", () => {
    const weight = weightOfCount(3, ONION);
    expect(weight).toEqual({ quantity: 330, unit: "g" });
    expect(shopCount(asked(75, weight), ONION)).toBe(3);
  });
});
