import { describe, expect, it } from "vitest";

import { ownCourse } from "./courses.js";

describe("the category of a food of one's own (CAT-08)", () => {
  it("makes a cheese with its types, and a dessert of the others", () => {
    const cheese = { category: "cheese", cheeseTypes: ["soft", "goat"] };
    expect(ownCourse(cheese)).toMatchObject({
      foodGroup: "cheese",
      course: { kind: "cheese", types: ["soft", "goat"] },
    });
    expect(ownCourse({ category: "fruit" })).toMatchObject({
      foodGroup: "fruit",
      course: { kind: "dessert", types: [] },
    });
    expect(ownCourse({ category: "dessert" }).foodGroup).toBeNull();
  });

  it("is nothing for a food saved before it", () => {
    expect(ownCourse({})).toEqual({ foodGroup: null, course: null });
  });
});
