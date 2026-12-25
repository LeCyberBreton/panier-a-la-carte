import { describe, expect, it } from "vitest";

import { person, week } from "./fixtures.js";
import { mealAmount } from "./mealAmount.js";

const DINNER = 3;
const NEXT_LUNCH = 5;
const everyone = [person("lou"), person("kim", { coefficient: 0.6 })];
const slotsOf = (guests) => week(guests).slots;

describe("for how many the dish of a meal is cooked", () => {
  it("counts the guests, and the portion of each", () => {
    expect(mealAmount(slotsOf(["lou", "kim"]), DINNER, everyone)).toEqual({
      people: 2,
      portions: 1.6,
      meals: 1,
    });
  });

  it("counts the meals that eat its leftovers, from either meal", () => {
    const slots = slotsOf(["lou"]);
    slots[NEXT_LUNCH] = { ...slots[NEXT_LUNCH], leftovers: { from: DINNER } };
    const amount = { people: 1, portions: 2, meals: 2 };
    expect(mealAmount(slots, DINNER, everyone)).toEqual(amount);
    expect(mealAmount(slots, NEXT_LUNCH, everyone)).toEqual(amount);
  });

  it("gives nothing when nobody known eats", () => {
    expect(mealAmount(slotsOf([]), DINNER, everyone)).toBeNull();
    expect(mealAmount(slotsOf(["gone"]), DINNER, everyone)).toBeNull();
  });
});
