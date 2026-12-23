import { describe, expect, it } from "vitest";

import { ceilingFor, DEFAULT_MODERATE_FACTOR, STATUSES } from "./statuses.js";

describe("ceilingFor", () => {
  it("allows the limit itself when limited", () => {
    expect(ceilingFor("limited")).toBe(1);
  });

  it("allows a multiple of the limit when moderate, 2 by default (S08)", () => {
    expect(DEFAULT_MODERATE_FACTOR).toBe(2);
    expect(ceilingFor("moderate")).toBe(2);
    expect(ceilingFor("moderate", 3)).toBe(3);
  });

  it("allows everything when tolerated, or when nothing is said", () => {
    expect(ceilingFor("tolerated")).toBeNull();
    expect(ceilingFor(undefined)).toBeNull();
    expect(STATUSES).toEqual(["tolerated", "moderate", "limited"]);
  });
});
