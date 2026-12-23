import { describe, expect, it } from "vitest";

import {
  DEFAULT_DAY_LIMITS,
  isLimit,
  limitsOf,
  newSlots,
  slotOf,
} from "./week.js";

describe("a week of menus (2.2)", () => {
  it("has 28 slots, four meals a day, with the members at each", () => {
    const slots = newSlots("2026-12-07", ["a", "b"]);
    expect(slots).toHaveLength(28);
    expect(slots.slice(0, 4).map((slot) => slot.meal)).toEqual([
      "breakfast",
      "lunch",
      "snack",
      "dinner",
    ]);
    expect(slots[27]).toEqual({
      date: "2026-12-13",
      meal: "dinner",
      guests: ["a", "b"],
      picnic: false,
      state: "toFill",
      freeText: "",
      limits: null,
      recipeId: null,
      leftovers: null,
      extras: [],
    });
  });

  it("starts with 20 and 60 minutes on weekdays, 60 and no limit on Sunday", () => {
    expect(DEFAULT_DAY_LIMITS.tuesday).toEqual({ prep: 20, cook: 60 });
    expect(DEFAULT_DAY_LIMITS.sunday).toEqual({ prep: 60, cook: null });
    expect(limitsOf({ tuesday: { prep: 30, cook: null } }, "tuesday")).toEqual({
      prep: 30,
      cook: null,
    });
    expect(limitsOf(null, "monday")).toEqual({ prep: 20, cook: 60 });
  });

  it("takes minutes above 0, or no limit (MEN-02)", () => {
    expect(isLimit(null)).toBe(true);
    expect(isLimit(45)).toBe(true);
    expect(isLimit(0)).toBe(false);
    expect(isLimit(12.5)).toBe(false);
  });
});

describe("the slot of a meal on a date", () => {
  it("counts days from Monday, then meals in their order", () => {
    // 2026-12-15 is a Tuesday: day 1, dinner is the fourth meal.
    expect(slotOf("2026-12-15", "dinner")).toEqual({
      monday: "2026-12-14",
      index: 7,
    });
    expect(slotOf("2026-12-20", "breakfast")).toEqual({
      monday: "2026-12-14",
      index: 24,
    });
  });
});
