import { describe, expect, it } from "vitest";

import {
  extendTimer,
  minutesOver,
  overTimer,
  startTimer,
  stopTimer,
  timeLeft,
} from "./cookingTimers.js";

const NOW = 1_000_000;
const rice = { step: 1, seconds: 1800, endsAt: NOW + 1_800_000 };
const meat = { step: 3, seconds: 300, endsAt: NOW + 300_000 };

describe("the kitchen timers", () => {
  it("run together, the first to end first", () => {
    const one = startTimer([], { step: 1, seconds: 1800 }, NOW);
    expect(startTimer(one, { step: 3, seconds: 300 }, NOW)).toEqual([
      meat,
      rice,
    ]);
  });

  it("start again rather than twice", () => {
    expect(startTimer([rice], { step: 1, seconds: 1800 }, NOW + 5)).toEqual([
      { ...rice, endsAt: rice.endsAt + 5 },
    ]);
  });

  it("stop one at a time", () => {
    expect(stopTimer([meat, rice], meat)).toEqual([rice]);
  });

  it("take more time from their end, or from now once over", () => {
    expect(extendTimer([meat], meat, 1, NOW)[0].endsAt).toBe(NOW + 360_000);
    const late = meat.endsAt + 500_000;
    expect(extendTimer([meat], meat, 2, late)[0].endsAt).toBe(late + 120_000);
  });

  it("are over at their end, even seen late", () => {
    expect(overTimer([meat, rice], meat.endsAt - 1)).toBeNull();
    expect(overTimer([meat, rice], meat.endsAt)).toBe(meat);
    expect(minutesOver(meat, meat.endsAt + 59_999)).toBe(0);
    expect(minutesOver(meat, meat.endsAt + 185_000)).toBe(3);
  });

  it("show what is left as a clock does", () => {
    const left = (seconds) => timeLeft({ endsAt: NOW + seconds * 1000 }, NOW);
    expect([left(245), left(9), left(-4), left(3845)]).toEqual([
      "4:05",
      "0:09",
      "0:00",
      "1:04:05",
    ]);
  });
});
