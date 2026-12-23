import { describe, expect, it } from "vitest";

import { eliminationFodmap } from "../household/criteria.js";
import { BY_ID, person, recipe, week } from "./fixtures.js";
import { guestsToCheck, isClear, manualCheck } from "./manualCheck.js";

const people = (needs) =>
  new Map(Object.entries(needs).map(([id, n]) => [id, person(id, n)]));
const check = (r, needs = { lou: {} }, base = week(Object.keys(needs))) =>
  manualCheck(r, base, 5, {
    byId: BY_ID,
    people: people(needs),
    dayLimits: null,
    budget: 1,
  });
const codes = (reasons) => reasons.map((r) => `${r.code}:${r.personId ?? ""}`);

describe("a recipe chosen by hand (2.2)", () => {
  it("is clear when it suits the meal and its guests", () => {
    expect(isClear(check(recipe("rice", [["rice", 80]])))).toBe(true);
  });

  it("is refused for an allergy, known or not given", () => {
    const needs = { lou: { allergens: ["nuts"] }, sam: {} };
    expect(codes(check(recipe("n", [["nut", 20]]), needs).refused)).toEqual([
      "allergen:lou",
    ]);
    expect(codes(check(recipe("m", [["mix", 20]]), needs).refused)).toEqual([
      "allergenUnknown:lou",
    ]);
  });

  it("asks to confirm a diet, a trigger or a limit, naming the guest", () => {
    const needs = {
      lou: { diets: ["noPork"], triggers: ["rice"] },
      sam: { fodmap: eliminationFodmap() },
    };
    const found = check(
      recipe("p", [
        ["pork", 100],
        ["rice", 50],
        ["bean", 100],
      ]),
      needs,
    );
    expect(codes(found.confirm).sort()).toEqual([
      "diet:lou",
      "fodmap:sam",
      "trigger:lou",
    ]);
    expect(found.refused).toEqual([]);
  });

  it("points out the rest: time, foods to avoid, repetition, budget", () => {
    const base = week();
    base.slots[1] = { ...base.slots[1], recipeId: "slow" };
    const slow = recipe("slow", [["rice", 80]], { prepMinutes: 90, cost: 3 });
    const needs = {
      lou: { dislikes: [{ ingredientId: "rice", level: "avoid" }] },
    };
    expect(codes(check(slow, needs, base).notes)).toEqual([
      "time:",
      "avoid:lou",
      "repeated:",
      "budget:",
    ]);
  });

  it("counts the guests of the meals that eat its leftovers (MEN-24)", () => {
    const base = week(["lou"]);
    base.slots[7] = {
      ...base.slots[7],
      guests: ["sam"],
      state: "leftovers",
      leftovers: { from: 5, proposed: false },
    };
    const needs = { lou: {}, sam: { allergens: ["nuts"] } };
    expect(
      codes(check(recipe("n", [["nut", 20]]), needs, base).refused),
    ).toEqual(["allergen:sam"]);
  });
});

describe("the guests to check for a meal (SIM-19)", () => {
  it("names each guest refused or to confirm once, not the notes", () => {
    const check = {
      refused: [{ code: "allergen", personId: "lou" }],
      confirm: [
        { code: "diet", personId: "lou" },
        { code: "trigger", personId: "sam" },
      ],
      notes: [{ code: "avoid", personId: "alex" }, { code: "repeated" }],
    };
    expect(guestsToCheck(check)).toEqual(["lou", "sam"]);
  });

  it("names nobody when the recipe suits everyone", () => {
    expect(guestsToCheck({ refused: [], confirm: [], notes: [] })).toEqual([]);
  });
});
