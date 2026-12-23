import { describe, expect, it } from "vitest";

import { SUBGROUPS } from "../ingredients/subgroups.js";
import {
  EU_ALLERGENS,
  criteriaOf,
  eliminationFodmap,
  noCriteria,
} from "./criteria.js";

describe("the criteria of a person (FOY-10 to FOY-17)", () => {
  it("start with nothing declared and every sub-group tolerated", () => {
    const none = noCriteria();
    expect(Object.keys(none.fodmap)).toEqual(SUBGROUPS);
    expect(Object.values(none.fodmap)).toEqual(
      SUBGROUPS.map(() => "tolerated"),
    );
    expect(none).toMatchObject({
      allergens: [],
      diets: [],
      triggers: [],
      dislikes: [],
      lessSaturatedFat: false,
    });
  });

  it("have an elimination preset with the six sub-groups to limit (FOY-11)", () => {
    expect(Object.values(eliminationFodmap())).toEqual(
      SUBGROUPS.map(() => "limit"),
    );
  });

  it("know the 14 allergens to declare in the European Union", () => {
    expect(EU_ALLERGENS).toHaveLength(14);
  });

  it("let nothing but criteria be changed through them", () => {
    expect(criteriaOf({ diets: ["vegan"], name: "X", coefficient: 9 })).toEqual(
      { diets: ["vegan"] },
    );
  });
});
