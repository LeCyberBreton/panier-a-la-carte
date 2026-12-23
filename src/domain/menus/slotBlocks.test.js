import { describe, expect, it } from "vitest";

import { BY_ID, person, recipe, week } from "./fixtures.js";
import { slotBlocks, tooLong } from "./slotBlocks.js";

const LIMITS = { prep: 20, cook: 60 };
const codes = (made, slot, people) =>
  slotBlocks(made, slot, {
    byId: BY_ID,
    people: new Map(people.map((p) => [p.id, p])),
    limits: LIMITS,
  }).map((reason) => reason.code);
const lunch = { ...week().slots[1], guests: ["lou"] };

describe("why a recipe cannot go in a slot (2.2, 2.5)", () => {
  it("fits when nothing stands in the way", () => {
    expect(codes(recipe("r", [["rice", 80]]), lunch, [person("lou")])).toEqual(
      [],
    );
  });

  it("follows the meal, the state, the season, the time and the picnic", () => {
    const made = recipe("r", [["rice", 80]], {
      meals: ["dinner"],
      state: "suspended",
      seasons: ["summer"],
      prepMinutes: 25,
      portable: false,
    });
    expect(codes(made, { ...lunch, picnic: true }, [])).toEqual([
      "meal",
      "suspended",
      "season",
      "time",
      "picnic",
    ]);
    expect(codes(recipe("t", [], { state: "toTry" }), lunch, [])).toEqual([]);
  });

  it("keeps each guest's allergies, diet, triggers and foods never", () => {
    const lou = person("lou", {
      allergens: ["nuts"],
      diets: ["noPork"],
      triggers: ["rice"],
      dislikes: [{ ingredientId: "bean", level: "never" }],
    });
    const made = recipe("r", [
      ["nut", 5],
      ["pork", 50],
      ["rice", 50],
      ["bean", 10],
    ]);
    expect(codes(made, lunch, [lou])).toEqual([
      "allergen",
      "diet",
      "trigger",
      "dislike",
    ]);
    expect(codes(recipe("m", [["mix", 5]]), lunch, [lou])).toEqual([
      "allergenUnknown",
    ]);
  });

  it("works out FODMAPs on the portion of each guest", () => {
    const lou = person("lou", {
      fodmap: { ...person("x").fodmap, gos: "limit" },
    });
    const beans = recipe("b", [["bean", 60]], { servings: 2 });
    expect(codes(beans, lunch, [lou])).toEqual([]);
    expect(codes(beans, lunch, [{ ...lou, coefficient: 1.5 }])).toEqual([
      "fodmap",
    ]);
    const moderate = { ...lou, fodmap: { ...lou.fodmap, gos: "moderate" } };
    expect(codes(recipe("c", [["bean", 60]]), lunch, [moderate])).toEqual([]);
  });

  it("ignores the needs of people who do not eat there (FOY-20)", () => {
    const sam = person("sam", { allergens: ["nuts"] });
    expect(codes(recipe("n", [["nut", 5]]), lunch, [sam])).toEqual([]);
  });

  it("tells a recipe that takes longer than a slot allows (MEN-07)", () => {
    expect(tooLong(recipe("r", [], { cookMinutes: 90 }), LIMITS)).toBe(true);
    expect(tooLong(recipe("r", []), { prep: null, cook: null })).toBe(false);
  });
});
