import { describe, expect, it } from "vitest";

import { watchedIn, watchersByFood } from "./watch.js";

const alex = { name: "Alex", watch: ["leek", "onion"] };
const sam = { name: "Sam", watch: [] };
const lee = { name: "Lee" };

describe("the foods to watch (JRN-36)", () => {
  it("are those of a recipe that a guest watches, by person", () => {
    expect(watchedIn([alex, sam, lee], ["leek", "rice", "onion"])).toEqual([
      { person: "Alex", ingredientIds: ["leek", "onion"] },
    ]);
    expect(watchedIn([alex], ["rice"])).toEqual([]);
    expect(watchedIn([], ["leek"])).toEqual([]);
  });

  it("say, for the list, who watches each food", () => {
    const both = { name: "Sam", watch: ["leek"] };
    expect(watchersByFood([alex, both, lee])).toEqual({
      leek: ["Alex", "Sam"],
      onion: ["Alex"],
    });
  });
});
