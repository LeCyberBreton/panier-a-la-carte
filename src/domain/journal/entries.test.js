import { describe, expect, it } from "vitest";

import {
  blankEntry,
  entriesByDay,
  hasContent,
  isScore,
  localMoment,
  proposedPerson,
} from "./entries.js";

const entry = (id, at, extra = {}) => ({
  id,
  at,
  createdAt: `2026-12-10T0${id}:00:00.000Z`,
  personId: "a",
  ...blankEntry("a"),
  ...{ at },
  ...extra,
});

describe("journal entries (2.9)", () => {
  it("start with nothing noted, now, to the minute (JRN-02, J7)", () => {
    const now = new Date(2026, 11, 10, 8, 5);
    expect(blankEntry("a", now)).toEqual({
      personId: "a",
      at: "2026-12-10T08:05",
      pain: null,
      bloating: null,
      gas: null,
      custom: {},
      meals: [],
      bristol: null,
      note: "",
    });
    expect(localMoment(now)).toBe("2026-12-10T08:05");
  });

  it("count a zero as noted, unlike nothing (JRN-02)", () => {
    expect(hasContent(blankEntry("a"))).toBe(false);
    expect(hasContent({ ...blankEntry("a"), gas: 0 })).toBe(true);
    expect(hasContent({ ...blankEntry("a"), note: "  " })).toBe(false);
    expect(hasContent({ ...blankEntry("a"), custom: { s1: 0 } })).toBe(true);
    expect(hasContent({ ...blankEntry("a"), bristol: 4 })).toBe(true);
    expect([null, 0, 10].every(isScore)).toBe(true);
    expect([-1, 11, 2.5, "3"].some(isScore)).toBe(false);
  });

  it("go by day, the latest first (JRN-07)", () => {
    const days = entriesByDay([
      entry("1", "2026-12-09T20:00"),
      entry("2", "2026-12-10T08:00"),
      entry("3", "2026-12-10T13:30"),
    ]);
    expect(
      days.map(({ date, entries }) => [date, entries.map(({ id }) => id)]),
    ).toEqual([
      ["2026-12-10", ["3", "2"]],
      ["2026-12-09", ["1"]],
    ]);
  });

  it("propose the person of the latest entry made, or the only one (J5)", () => {
    const people = [{ id: "a" }, { id: "b" }];
    const entries = [
      entry("1", "2026-12-10T08:00", { personId: "b" }),
      entry("2", "2026-12-09T08:00", { personId: "a" }),
    ];
    expect(proposedPerson(entries, people)).toBe("a");
    expect(proposedPerson([], people)).toBeNull();
    expect(proposedPerson([], [{ id: "c" }])).toBe("c");
    // A person removed since is not proposed.
    expect(proposedPerson(entries, [{ id: "b" }])).toBe("b");
  });
});
