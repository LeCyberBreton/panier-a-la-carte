import { describe, expect, it } from "vitest";

import {
  amountFor,
  readAmount,
  recipeAddress,
  withPeople,
} from "./recipeAddress.js";

const read = (address) => readAmount(address.split("/").slice(4));

describe("the address of a recipe, for how many", () => {
  it("stays short for people who take one portion each", () => {
    expect(recipeAddress("soup")).toBe("#/recipes/soup");
    expect(recipeAddress("soup", null, "cook")).toBe("#/recipes/soup/cook");
    expect(recipeAddress("soup", amountFor(3))).toBe("#/recipes/soup/for/3");
    expect(recipeAddress("soup", amountFor(3), "cook")).toBe(
      "#/recipes/soup/cook/3",
    );
  });

  it("is read back, with the portions and the meals", () => {
    const amounts = [
      amountFor(2),
      { people: 3, portions: 2.6, meals: 1 },
      { people: 2, portions: 4, meals: 2 },
      { people: 2, portions: 2, meals: 2 },
    ];
    for (const amount of amounts) {
      expect(read(recipeAddress("soup", amount))).toEqual(amount);
    }
  });

  it("gives nothing when it makes no sense", () => {
    for (const parts of [
      [],
      ["0"],
      ["21"],
      ["2.5"],
      ["two"],
      ["2", "0"],
      ["2", "999"],
      ["2", "-1"],
      ["2", "2", "0"],
      ["2", "2", "10"],
    ]) {
      expect(readAmount(parts), parts.join("/")).toBeNull();
    }
  });

  it("keeps what each one takes when the people change", () => {
    const family = { people: 2, portions: 1.6, meals: 1 };
    expect(withPeople(family, 4)).toEqual({
      people: 4,
      portions: 3.2,
      meals: 1,
    });
  });
});
