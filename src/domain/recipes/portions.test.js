import { describe, expect, it } from "vitest";

import { scaledQuantity } from "./portions.js";

describe("the quantities of a recipe for other people", () => {
  it("keeps the written quantity for the servings of the recipe", () => {
    expect(scaledQuantity(1.3, 4, 4)).toBe(1.3);
  });

  it("follows the number of people", () => {
    expect(scaledQuantity(300, 4, 2)).toBe(150);
    expect(scaledQuantity(4, 4, 6)).toBe(6);
  });

  it("rounds to quarters, halves or whole numbers", () => {
    expect(scaledQuantity(1, 4, 1)).toBe(0.25);
    expect(scaledQuantity(3, 4, 3)).toBe(2.5);
    expect(scaledQuantity(250, 4, 3)).toBe(188);
  });

  it("never gives nothing", () => {
    expect(scaledQuantity(0.25, 4, 1)).toBe(0.25);
  });
});
