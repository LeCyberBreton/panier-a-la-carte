import { describe, expect, it } from "vitest";

import { chosenMeals, looksAhead, stageOf } from "./weekStage.js";

const slot = (more = {}) => ({
  ...{ state: "toFill", recipeId: null, freeText: "", leftovers: null },
  ...more,
});
const open = { state: "open" };
const closed = { state: "closed" };

describe("the meals chosen in a week", () => {
  it("are those with a dish, its leftovers or a free meal", () => {
    const slots = [
      slot({ state: "proposed", recipeId: "soup" }),
      slot({ state: "leftovers", leftovers: { from: 0 } }),
      slot({ freeText: "Pizza" }),
      slot(),
      slot({ state: "leftovers", leftovers: { from: 3 } }),
      slot({ state: "noMeal", recipeId: "soup" }),
    ];
    expect(chosenMeals(slots)).toBe(3);
  });

  it("are none in a week not prepared", () => {
    expect(chosenMeals(undefined)).toBe(0);
    expect(chosenMeals(null)).toBe(0);
  });
});

describe("the step a week is at", () => {
  it.each([
    ["menus", { meals: 0, needs: 0, list: null }],
    ["list", { meals: 13, needs: 24, list: null }],
    ["nothing", { meals: 2, needs: 0, list: null }],
    ["trip", { meals: 13, needs: 24, list: open }],
    ["done", { meals: 13, needs: 24, list: closed }],
    // The menus emptied since: the list made is still there to shop with.
    ["trip", { meals: 0, needs: 0, list: open }],
  ])("is %s", (stage, week) => {
    expect(stageOf(week)).toBe(stage);
  });
});

describe("the week the home page looks at", () => {
  it("is the week after once its menus have begun", () => {
    expect(looksAhead({ nextMeals: 1, list: null })).toBe(true);
    expect(looksAhead({ nextMeals: 1, list: closed })).toBe(true);
  });

  it("stays this week while its shopping is to do, or without menus after", () => {
    expect(looksAhead({ nextMeals: 1, list: open })).toBe(false);
    expect(looksAhead({ nextMeals: 0, list: closed })).toBe(false);
  });
});
