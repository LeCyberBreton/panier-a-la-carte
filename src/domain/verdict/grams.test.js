import { describe, expect, it } from "vitest";

import { gramsOf } from "./grams.js";
import { bareEgg, egg, milk, plain } from "./fixtures.js";

describe("gramsOf", () => {
  it("keeps grams as they are", () => {
    expect(gramsOf(plain, 120)).toBe(120);
  });

  it("weighs a piece with its average weight", () => {
    expect(gramsOf(egg, 2)).toBe(100);
  });

  it("weighs a liquid with its density", () => {
    expect(gramsOf(milk, 100)).toBeCloseTo(120);
  });

  it("does not guess a weight or a density that is not known", () => {
    expect(gramsOf(bareEgg, 2)).toBeNull();
    expect(gramsOf({ ...milk, densityGPerMl: 0 }, 100)).toBeNull();
    expect(gramsOf({ ...plain, unit: "bunch" }, 1)).toBeNull();
  });
});
