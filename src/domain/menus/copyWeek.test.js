import { describe, expect, it } from "vitest";

import { copyWeek } from "./copyWeek.js";
import { week } from "./fixtures.js";

describe("a past week copied (MEN-26)", () => {
  it("keeps its meals day for day, with its free days", () => {
    const source = week(["lou", "sam"]);
    source.leftoversWanted = 2;
    source.days = { "2026-12-09": { free: true, limits: null } };
    source.slots[5] = { ...source.slots[5], recipeId: "a", state: "locked" };
    source.slots[5].atHand = "a";
    const copy = copyWeek(source, "2027-01-04");
    expect(copy).toMatchObject({
      startDate: "2027-01-04",
      copiedFrom: "2026-12-07",
      leftoversWanted: 2,
      days: { "2027-01-06": { free: true, limits: null } },
    });
    expect(copy.slots[5]).toMatchObject({
      date: "2027-01-05",
      meal: "lunch",
      guests: ["lou", "sam"],
      recipeId: "a",
      state: "locked",
      // To buy again: what was at home that week is eaten.
      atHand: null,
    });
    expect(copy.slots[27].date).toBe("2027-01-10");
  });
});
