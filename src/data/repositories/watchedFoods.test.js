import { describe, expect, it } from "vitest";

import { watchedFoods } from "./watchedFoods.js";

const people = { all: async () => [{ name: "Alex", watch: ["leek"] }] };
const settings = (on) => ({ getLandmarks: async () => on });

describe("the foods to watch for the list (JRN-36, J10)", () => {
  it("name who watches them", async () => {
    expect(await watchedFoods(settings(true), people)).toEqual({
      leek: ["Alex"],
    });
  });

  it("are none when the landmarks are turned off", async () => {
    expect(await watchedFoods(settings(false), people)).toEqual({});
  });
});
