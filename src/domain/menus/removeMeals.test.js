import { describe, expect, it } from "vitest";

import { week } from "./fixtures.js";
import { leftToCook, removableMeals, removeMeals } from "./removeMeals.js";

// Monday dinner is cooked, Tuesday lunch eats its leftovers, Tuesday dinner is
// a free meal, and there is no meal on Wednesday at lunch.
const CHANGES = {
  3: {
    recipeId: "soup",
    state: "locked",
    picnic: true,
    limits: { prep: 45, cook: null },
    extras: [
      { kind: "cheese", ingredientId: "brie", quantity: 30, off: false },
      { kind: "dessert", ingredientId: "pear", quantity: 80, off: false },
    ],
  },
  5: { leftovers: { from: 3, proposed: true }, state: "leftovers" },
  7: { freeText: "Restaurant" },
  9: { recipeId: "stew", state: "noMeal" },
};
const slots = week().slots.map((slot, index) => ({
  ...slot,
  ...CHANGES[index],
}));

describe("deleting several meals", () => {
  it("offers dishes, leftovers and free meals, not empty meals", () => {
    expect(removableMeals(slots)).toEqual([3, 5, 7]);
  });

  it("empties the meals, and keeps who eats, the times and the picnic", () => {
    const after = removeMeals(slots, [3, 5, 7]);
    expect(removableMeals(after)).toEqual([]);
    expect(after[3]).toMatchObject({
      state: "toFill",
      recipeId: null,
      extras: [],
      guests: ["lou"],
      picnic: true,
      limits: { prep: 45, cook: null },
    });
    expect(after[7]).toMatchObject({ state: "toFill", freeText: "" });
  });

  it("leaves the other meals as they were", () => {
    const after = removeMeals(slots, [7]);
    after.forEach((slot, index) => {
      if (index !== 7) {
        expect(slot).toBe(slots[index]);
      }
    });
  });

  it("lets a meal that ate the leftovers cook the dish itself", () => {
    expect(leftToCook(slots, [3])).toEqual([5]);
    expect(leftToCook(slots, [3, 5])).toEqual([]);
    expect(removeMeals(slots, [3])[5]).toMatchObject({
      recipeId: "soup",
      state: "locked",
      leftovers: null,
    });
  });

  it("does not buy again a dish cooked with what is at home (DIS)", () => {
    const atHome = slots.map((slot, index) =>
      index === 3 ? { ...slot, atHand: "soup" } : slot,
    );
    const after = removeMeals(atHome, [3]);
    expect(after[3].atHand).toBeNull();
    expect(after[5].atHand).toBe("soup");
  });
});
