import { describe, expect, it } from "vitest";

import { dateLimits, slotLimits } from "./limits.js";

const SETTINGS = { tuesday: { prep: 30, cook: 45 } };
const week = (days = {}) => ({ startDate: "2026-12-07", days });
const TUESDAY = "2026-12-08";

describe("the time limits of a meal (MEN-04, MEN-05)", () => {
  it("are those of the day of the week, by default", () => {
    expect(dateLimits(SETTINGS, week(), TUESDAY)).toEqual({
      prep: 30,
      cook: 45,
    });
    expect(dateLimits(null, week(), "2026-12-09")).toEqual({
      prep: 20,
      cook: 60,
    });
  });

  it("are those of Sunday on a free day", () => {
    const free = week({ [TUESDAY]: { free: true, limits: null } });
    expect(dateLimits(SETTINGS, free, TUESDAY)).toEqual({
      prep: 60,
      cook: null,
    });
  });

  it("come from the slot, then the date, then the day", () => {
    const forced = week({
      [TUESDAY]: { free: true, limits: { prep: 10, cook: 10 } },
    });
    expect(dateLimits(SETTINGS, forced, TUESDAY)).toEqual({
      prep: 10,
      cook: 10,
    });
    const slot = { date: TUESDAY, limits: null };
    expect(slotLimits(SETTINGS, forced, slot)).toEqual({ prep: 10, cook: 10 });
    const own = { ...slot, limits: { prep: 5, cook: null } };
    expect(slotLimits(SETTINGS, forced, own)).toEqual({ prep: 5, cook: null });
  });
});
