import { describe, expect, it } from "vitest";

import { fillWeek } from "./fillWeek.js";
import { newSlots } from "./week.js";

describe("filling a week (MEN-20)", () => {
  it("keeps the meals not planned as saved, and tells what it did", () => {
    const slots = newSlots("2026-12-07", ["alex"]).map((slot, index) =>
      index === 0 ? { ...slot, state: "locked", recipeId: "porridge" } : slot,
    );
    const context = {
      recipes: [],
      byId: new Map(),
      people: new Map(),
      dayLimits: {},
      nutrition: { groups: {}, guidelines: [] },
      budget: null,
    };
    const options = { planned: ["lunch"], context, onlyEmpty: true };
    const filled = fillWeek({ slots, seed: 4 }, options);
    expect(filled.previous).toEqual({ slots, seed: 4 });
    expect(filled.seed).toBe(4);
    expect(filled.slots[0]).toBe(slots[0]);
    expect(filled.changed).toBe(0);
    expect(
      fillWeek({ slots, seed: 4 }, { ...options, another: true }).seed,
    ).toBe(5);
  });
});
