import { describe, expect, it } from "vitest";

import {
  SUBGROUPS,
  isLimitMap,
  isLimitValue,
  parseLimit,
} from "./subgroups.js";

describe("parseLimit", () => {
  it("reads a number with a comma or a point, zero included", () => {
    expect(parseLimit("12")).toBe(12);
    expect(parseLimit(" 7,5 ")).toBe(7.5);
    expect(parseLimit("0.25")).toBe(0.25);
    expect(parseLimit("0")).toBe(0);
    expect(parseLimit(".5")).toBe(0.5);
  });

  it("refuses what is not a number from zero", () => {
    for (const text of ["", "  ", "-1", "abc", "1,2,3", "1e3", "∞"]) {
      expect(parseLimit(text), text).toBeNull();
    }
  });
});

describe("isLimitValue", () => {
  it("accepts a quantity from zero or the mark of no limit", () => {
    expect(isLimitValue({ limitG: 0 })).toBe(true);
    expect(isLimitValue({ limitG: 12.5 })).toBe(true);
    expect(isLimitValue({ free: true })).toBe(true);
  });

  it("refuses anything else", () => {
    for (const value of [
      null,
      "12",
      {},
      { limitG: -1 },
      { limitG: "12" },
      { limitG: Infinity },
      { free: false },
      { free: true, limitG: 3 },
      { limitG: 3, extra: 1 },
    ]) {
      expect(isLimitValue(value), JSON.stringify(value)).toBe(false);
    }
  });
});

describe("isLimitMap", () => {
  it("accepts limits keyed by known sub-groups", () => {
    expect(isLimitMap({})).toBe(true);
    expect(isLimitMap({ gos: { limitG: 3 }, lactose: { free: true } })).toBe(
      true,
    );
    expect(SUBGROUPS).toHaveLength(6);
  });

  it("refuses an unknown sub-group, a bad limit or a non-object", () => {
    expect(isLimitMap({ sugar: { limitG: 3 } })).toBe(false);
    expect(isLimitMap({ gos: { limitG: -3 } })).toBe(false);
    expect(isLimitMap(null)).toBe(false);
    expect(isLimitMap([])).toBe(false);
  });
});
