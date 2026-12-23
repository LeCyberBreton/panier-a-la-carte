import { describe, expect, it } from "vitest";

import {
  addDays,
  dayOf,
  isMealDate,
  localDate,
  mondayOf,
  weekDates,
} from "./dates.js";

describe("the dates of the menus (DAT-03, S09)", () => {
  it("find the Monday of a week, across months and years", () => {
    expect(mondayOf("2026-12-08")).toBe("2026-12-07");
    expect(mondayOf("2026-12-07")).toBe("2026-12-07");
    expect(mondayOf("2026-12-13")).toBe("2026-12-07");
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
  });

  it("count days through a change of hour", () => {
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(dayOf("2026-03-29")).toBe("sunday");
    expect(weekDates("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });

  it("read the local date of a moment, and check a date", () => {
    expect(localDate(new Date(2026, 11, 8, 23, 30))).toBe("2026-12-08");
    expect(isMealDate("2026-02-29")).toBe(false);
    expect(isMealDate("2028-02-29")).toBe(true);
    expect(isMealDate("8/12/2026")).toBe(false);
  });
});
