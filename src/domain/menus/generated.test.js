import { describe, expect, it } from "vitest";

import { countChanged, hasMealsToPick, sameSlots } from "./generated.js";

const slot = (recipeId) => ({ recipeId, guests: ["a"] });

describe("what a generation changed (ERG-03)", () => {
  it("counts the slots that are not the same", () => {
    const before = [slot(null), slot("soup"), slot(null)];
    const after = [slot("rice"), slot("soup"), slot("pie")];
    expect(countChanged(before, after)).toBe(2);
    expect(countChanged(after, after)).toBe(0);
  });

  it("tells whether the slots are the same", () => {
    expect(sameSlots([slot("a")], [slot("a")])).toBe(true);
    expect(sameSlots([slot("a")], [slot("b")])).toBe(false);
  });
});

describe("the main action of a week (SIM-12)", () => {
  const slot = (changes) => ({
    state: "toFill",
    recipeId: null,
    freeText: "",
    ...changes,
  });

  it("is to choose meals while a slot can hold a recipe and has none", () => {
    expect(
      hasMealsToPick([slot({ state: "proposed", recipeId: "r" }), slot()]),
    ).toBe(true);
  });

  it("is the list once every slot is chosen, free or without a meal", () => {
    expect(
      hasMealsToPick([
        slot({ state: "proposed", recipeId: "r" }),
        slot({ state: "noMeal" }),
        slot({ freeText: "Restaurant" }),
        slot({ state: "leftovers" }),
      ]),
    ).toBe(false);
  });
});
