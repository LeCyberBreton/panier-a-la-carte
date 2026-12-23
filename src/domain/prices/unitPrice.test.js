import { describe, expect, it } from "vitest";

import { unitDecimals, unitPrice, variation } from "./unitPrice.js";

const price = (cents, quantity, unit) => ({ cents, quantity, unit });

describe("unitPrice", () => {
  // The nine examples of the specification, rounded as shown.
  it.each([
    [price(220, 12, "piece"), "0.183", "piece"],
    [price(215, 12, "piece"), "0.179", "piece"],
    [price(400, 20, "piece"), "0.200", "piece"],
    [price(240, 1000, "g"), "2.40", "kg"],
    [price(150, 750, "g"), "2.00", "kg"],
    [price(110, 500, "ml"), "2.20", "l"],
    [price(190, 1000, "ml"), "1.90", "l"],
    [price(100, 1, "bunch"), "1.00", "bunch"],
    [price(278, 2043, "g"), "1.36", "kg"],
  ])("prices %j", (input, shown, measure) => {
    const result = unitPrice(input);
    expect(result.measure).toBe(measure);
    expect((result.cents / 100).toFixed(unitDecimals(result))).toBe(shown);
  });

  it("gives the change in percent (2.20 € to 2.30 € for 12)", () => {
    const change = variation(price(230, 12, "piece"), price(220, 12, "piece"));
    expect(change).toBeCloseTo(4.5, 1);
  });

  it("does not compare different measures (REF-05)", () => {
    expect(variation(price(1, 1, "bunch"), price(1, 1000, "g"))).toBeNull();
  });
});
