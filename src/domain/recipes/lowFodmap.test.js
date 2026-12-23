import { describe, expect, it } from "vitest";
import { FODMAP_SUBGROUPS, lowFodmapLabels } from "./lowFodmap.js";

describe("the low FODMAP labels of a recipe", () => {
  it("say low FODMAP when every sub-group is low", () => {
    expect(lowFodmapLabels([...FODMAP_SUBGROUPS].reverse())).toEqual([
      "lowFodmap",
    ]);
  });

  it("name each sub-group otherwise, in the order of the acronym", () => {
    expect(lowFodmapLabels(["mannitol", "fructans", "lactose"])).toEqual([
      "low.fructans",
      "low.lactose",
      "low.mannitol",
    ]);
  });

  it("are none without a declaration", () => {
    expect(lowFodmapLabels(undefined)).toEqual([]);
    expect(lowFodmapLabels([])).toEqual([]);
    expect(lowFodmapLabels(["inulin"])).toEqual([]);
  });
});
