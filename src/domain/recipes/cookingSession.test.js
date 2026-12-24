import { describe, expect, it } from "vitest";

import { NEW_SESSION, readSession, writeSession } from "./cookingSession.js";

const NOW = 1_000_000;
const steps = "Peel.\nCook 5 minutes.";
const session = {
  step: 2,
  timers: [{ step: 2, seconds: 300, endsAt: NOW + 300_000 }],
};
const kept = writeSession(session, { steps, now: NOW });
const read = (text, changes) =>
  readSession(text, { steps, count: 2, now: NOW + 1000, ...changes });

describe("the place kept in a recipe", () => {
  it("is found again with its timers", () => {
    expect(read(kept)).toEqual(session);
  });

  it("is forgotten when the steps have changed, or the day after", () => {
    expect(read(kept, { steps: "Peel." })).toEqual(NEW_SESSION);
    expect(read(kept, { now: NOW + 13 * 3_600_000 })).toEqual(NEW_SESSION);
  });

  it.each([
    null,
    "",
    "{",
    "[]",
    "3",
    writeSession({ step: 9, timers: [] }, { steps, now: NOW }),
    writeSession({ step: 1, timers: [{}] }, { steps, now: NOW }),
    writeSession({ step: 1, timers: null }, { steps, now: NOW }),
  ])("starts over from what cannot be read: %s", (text) => {
    expect(read(text)).toEqual(NEW_SESSION);
  });
});
