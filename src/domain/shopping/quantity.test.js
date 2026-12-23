import { describe, expect, it } from "vitest";

import {
  BASE_UNITS,
  INPUT_UNIT_NAMES,
  isLeast,
  parseQuantity,
  startQuantity,
  stepQuantity,
  toBaseQuantity,
  toShownQuantity,
} from "./quantity.js";

describe("parseQuantity", () => {
  it("reads whole and decimal numbers, with a comma or a point", () => {
    expect(parseQuantity("12")).toBe(12);
    expect(parseQuantity(" 1,5 ")).toBe(1.5);
    expect(parseQuantity("1.5")).toBe(1.5);
    expect(parseQuantity(",5")).toBe(0.5);
  });

  it("refuses what is not a positive number", () => {
    for (const text of ["", "0", "-1", "abc", "1,5,2", "1e3", "0,0001"]) {
      expect(parseQuantity(text), text).toBeNull();
    }
    expect(parseQuantity("9".repeat(400))).toBeNull();
  });
});

describe("toBaseQuantity", () => {
  it("stores every unit the user can choose in a base unit", () => {
    for (const unit of INPUT_UNIT_NAMES) {
      expect(BASE_UNITS).toContain(toBaseQuantity(1, unit).unit);
    }
  });

  it("converts kilograms and litres", () => {
    expect(toBaseQuantity(1.2, "kg")).toEqual({ quantity: 1200, unit: "g" });
    expect(toBaseQuantity(0.75, "l")).toEqual({ quantity: 750, unit: "ml" });
    expect(toBaseQuantity(3, "bunch")).toEqual({ quantity: 3, unit: "bunch" });
  });
});

describe("toShownQuantity", () => {
  it("uses the larger unit from one of it on", () => {
    expect(toShownQuantity(1200, "g")).toEqual({ value: 1.2, unit: "kg" });
    expect(toShownQuantity(1000, "ml")).toEqual({ value: 1, unit: "l" });
    expect(toShownQuantity(999, "g")).toEqual({ value: 999, unit: "g" });
    expect(toShownQuantity(12, "piece")).toEqual({ value: 12, unit: "piece" });
  });
});

describe("the quantity chosen with − and + (SIM-03)", () => {
  it("starts from the kept quantity, else one piece", () => {
    expect(startQuantity({ quantity: 500, unit: "g" })).toEqual({
      quantity: 500,
      unit: "g",
    });
    expect(startQuantity({ quantity: null, unit: null })).toEqual({
      quantity: 1,
      unit: "piece",
    });
  });

  it("moves by a step of its unit, never below one step", () => {
    expect(stepQuantity(6, "piece", 1)).toBe(7);
    expect(stepQuantity(500, "g", -1)).toBe(400);
    expect(stepQuantity(250, "ml", -1)).toBe(250);
    expect(stepQuantity(1, "piece", -1)).toBe(1);
  });

  it("rounds an odd quantity to the step it moves from", () => {
    expect(stepQuantity(130, "g", 1)).toBe(200);
  });

  it("says when − would bring nothing", () => {
    expect(isLeast(1, "piece")).toBe(true);
    expect(isLeast(200, "g")).toBe(false);
  });
});
