import { describe, expect, it } from "vitest";

import { alternatives } from "./alternatives.js";
import { BY_ID, person, recipe, week } from "./fixtures.js";
import { generateWeek } from "./generate.js";
import { leftoverSources, servedRecipeId } from "./leftovers.js";

const MAINS = { meals: ["lunch", "dinner"] };
const RECIPES = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]
  .map((id) => recipe(id, [["rice", 80]], MAINS))
  .concat(recipe("nutty", [["nut", 30]], MAINS));
const context = (people = { lou: {}, sam: {} }) => ({
  recipes: RECIPES,
  byId: BY_ID,
  people: new Map(
    Object.entries(people).map(([id, needs]) => [id, person(id, needs)]),
  ),
  dayLimits: null,
});
const leftoverSlots = (slots) => slots.filter((slot) => slot.leftovers);

describe("leftovers (MEN-24)", () => {
  it("come from a lunch or a dinner of the same day or the two before", () => {
    const { slots } = week();
    // Wednesday lunch is the 10th slot: Monday and Tuesday mains before it.
    expect(leftoverSources(slots, 9)).toEqual([7, 5, 3, 1]);
    expect(leftoverSources(slots, 8)).toEqual([]);
    expect(leftoverSources(slots, 27)).toEqual([25, 23, 21, 19, 17]);
  });

  it("are proposed up to the number wanted, a dinner eaten again at lunch", () => {
    const slots = generateWeek({
      week: { ...week(), leftoversWanted: 2 },
      ...context(),
    });
    const found = leftoverSlots(slots);
    expect(found).toHaveLength(2);
    for (const slot of found) {
      expect(slot).toMatchObject({ meal: "lunch", state: "leftovers" });
      expect(slots[slot.leftovers.from].meal).toBe("dinner");
      expect(slots[slot.leftovers.from].recipeId).toBeTruthy();
    }
    expect(slots.filter((slot) => slot.recipeId)).toHaveLength(12);
  });

  it("keeps those chosen by hand, with a dish that suits their guests", () => {
    const base = week(["lou"]);
    base.slots[5] = { ...base.slots[5], guests: ["lou", "sam"] };
    base.slots[5].state = "leftovers";
    base.slots[5].leftovers = { from: 3, proposed: false };
    const nuts = { sam: { allergens: ["nuts"] }, lou: {} };
    const onlyNuts = { ...context(nuts), recipes: [RECIPES.at(-1)] };
    const slots = generateWeek({ week: base, ...onlyNuts });
    expect(slots[5].leftovers).toEqual({ from: 3, proposed: false });
    expect(slots[3].recipeId).toBeNull();
    const fitting = generateWeek({ week: base, ...context(nuts) });
    expect(servedRecipeId(fitting, 5)).not.toBe("nutty");
    expect(servedRecipeId(fitting, 5)).toBe(fitting[3].recipeId);
    const others = alternatives({ ...base, slots: fitting }, 3, context(nuts));
    expect(others.map((r) => r.id)).not.toContain("nutty");
  });

  it("are given up when their meal finds no recipe", () => {
    const slots = generateWeek({
      week: { ...week(), leftoversWanted: 3 },
      ...context(),
      recipes: [],
    });
    expect(leftoverSlots(slots)).toHaveLength(0);
  });
});
