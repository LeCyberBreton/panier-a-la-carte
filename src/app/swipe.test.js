import { describe, expect, it } from "vitest";

import { isTabRoot, swipeTarget } from "./swipe.js";

const gesture = (dx, dy = 0) => ({ startX: 200, dx, dy, width: 390 });

describe("changing page by swiping", () => {
  it("goes to the next page towards the left, the one before towards the right", () => {
    expect(swipeTarget(gesture(-120), "menus")).toBe("shopping");
    expect(swipeTarget(gesture(120), "menus")).toBe("home");
  });

  it("stops at the first and the last page", () => {
    expect(swipeTarget(gesture(120), "home")).toBeNull();
    expect(swipeTarget(gesture(-120), "more")).toBeNull();
  });

  it("ignores a short or slanted gesture", () => {
    expect(swipeTarget(gesture(-50), "menus")).toBeNull();
    expect(swipeTarget(gesture(-120, 80), "menus")).toBeNull();
  });

  it("leaves a swipe from the edge to the phone's back gesture", () => {
    expect(
      swipeTarget({ startX: 10, dx: 150, dy: 0, width: 390 }, "menus"),
    ).toBeNull();
    expect(
      swipeTarget({ startX: 380, dx: -150, dy: 0, width: 390 }, "menus"),
    ).toBeNull();
  });
});

describe("the screens where a swipe changes page", () => {
  it("is the first screen of each page, a week of menus included", () => {
    for (const hash of ["", "#/home", "#/shopping", "#/menus", "#/more"]) {
      expect(isTabRoot(hash)).toBe(true);
    }
    expect(isTabRoot("#/menus/2026-12-07")).toBe(true);
  });

  it("is not a list, a meal, a recipe, a person or the catalogue", () => {
    for (const hash of [
      "#/shopping/abc",
      "#/menus/2026-12-07/5",
      "#/menus/times",
      "#/recipes/soup",
      "#/household",
      "#/household/p1",
      "#/ingredients",
    ]) {
      expect(isTabRoot(hash)).toBe(false);
    }
  });
});
