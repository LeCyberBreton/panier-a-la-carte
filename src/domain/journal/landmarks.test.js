import { describe, expect, it } from "vitest";

import {
  THRESHOLD,
  classOf,
  landmarksOf,
  pendingLandmarks,
  symptomsOf,
} from "./landmarks.js";

const meal = (day, extra = {}) => ({
  date: `2026-12-0${day}`,
  meal: "dinner",
  state: "eaten",
  name: `Dish ${day}`,
  ingredientIds: ["leek", "salt"],
  eaten: "",
  ...extra,
});
const entry = (extra = {}) => ({
  personId: "a",
  at: "2026-12-09T09:00",
  pain: null,
  bloating: null,
  gas: null,
  custom: {},
  meals: [],
  ...extra,
});
const PANTRY = ["salt"];

describe("what an entry says of symptoms (J8)", () => {
  it("counts a symptom at 1 or more, not 0, not 'not noted', not the transit", () => {
    expect(symptomsOf(entry({ pain: 1 }))).toEqual({
      kind: "symptom",
      peak: 1,
    });
    expect(symptomsOf(entry({ pain: 0, gas: 0 }))).toEqual({
      kind: "clear",
      peak: 0,
    });
    expect(symptomsOf(entry({ bristol: 7 }))).toEqual({
      kind: "unknown",
      peak: 0,
    });
    expect(symptomsOf(entry({ pain: 0, custom: { s: 4 } }))).toEqual({
      kind: "symptom",
      peak: 4,
    });
  });
});

describe("the landmarks of a person (2.11)", () => {
  it("count the meals eaten before a symptom, once each, pantry left out", () => {
    const entries = [
      entry({ gas: 4, meals: [meal(1), meal(2)] }),
      // The same meal before two entries is one meal, with the higher score.
      entry({ pain: 8, meals: [meal(2)] }),
      entry({ gas: 2, meals: [meal(3, { state: "skipped" })] }),
    ];
    const [leek, ...rest] = landmarksOf(entries, "a", PANTRY);
    expect(rest).toEqual([]);
    expect(leek).toMatchObject({ ingredientId: "leek", count: 2, without: 0 });
    expect(leek.mean).toBe(6);
    expect(leek.meals.map(({ peak }) => peak)).toEqual([4, 8]);
  });

  it("count the meals before an entry where all symptoms are 0, apart", () => {
    const entries = [
      entry({ gas: 3, meals: [meal(1)] }),
      entry({
        pain: 0,
        meals: [meal(2), meal(3, { ingredientIds: ["rice"] })],
      }),
      // Nothing noted: neither before a symptom nor without one.
      entry({ bristol: 4, meals: [meal(4)] }),
    ];
    const found = landmarksOf(entries, "a", PANTRY);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      ingredientId: "leek",
      count: 1,
      without: 1,
    });
  });

  it("leave out the other people and a meal that changed", () => {
    const entries = [
      entry({ personId: "b", gas: 3, meals: [meal(1)] }),
      entry({
        gas: 3,
        meals: [meal(2, { state: "changed", ingredientIds: [] })],
      }),
    ];
    expect(landmarksOf(entries, "a", PANTRY)).toEqual([]);
  });

  it("are sorted by count, then by food", () => {
    const entries = [
      entry({ gas: 1, meals: [meal(1, { ingredientIds: ["b", "a"] })] }),
      entry({ gas: 1, meals: [meal(2, { ingredientIds: ["b"] })] }),
    ];
    expect(landmarksOf(entries, "a", []).map((l) => l.ingredientId)).toEqual([
      "b",
      "a",
    ]);
  });
});

describe("the landmarks put to the user (JRN-34, J11)", () => {
  const found = (count) => [{ ingredientId: "leek", count, without: 0 }];
  const person = (extra = {}) => ({
    triggers: [],
    watch: [],
    dismissed: {},
    ...extra,
  });

  it("wait for three meals, and for a food not classed", () => {
    expect(THRESHOLD).toBe(3);
    expect(pendingLandmarks(found(2), person())).toEqual([]);
    expect(pendingLandmarks(found(3), person())).toHaveLength(1);
    expect(pendingLandmarks(found(5), person({ triggers: ["leek"] }))).toEqual(
      [],
    );
    expect(pendingLandmarks(found(5), person({ watch: ["leek"] }))).toEqual([]);
    expect(classOf(person({ triggers: ["leek"] }), "leek")).toBe("avoid");
    expect(classOf(person({ watch: ["leek"] }), "leek")).toBe("watch");
    expect(classOf(person(), "leek")).toBeNull();
  });

  it("come back after an ignore only three meals later", () => {
    const ignored = person({ dismissed: { leek: 3 } });
    expect(pendingLandmarks(found(5), ignored)).toEqual([]);
    expect(pendingLandmarks(found(6), ignored)).toHaveLength(1);
  });
});
