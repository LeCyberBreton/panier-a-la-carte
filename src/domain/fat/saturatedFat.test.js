import { describe, expect, it } from "vitest";

import { saturatedFatOf } from "./saturatedFat.js";

const fat = (gPer100g) => ({ gPer100g, source: "test-paper" });
const item = (id, unit, saturatedFat, extra = {}) => ({
  id,
  unit,
  pieceWeightG: null,
  densityGPerMl: null,
  saturatedFat,
  ...extra,
});
const butter = item("butter", "g", fat(50));
const egg = item("egg", "piece", fat(3), { pieceWeightG: 50 });
const unknownFat = item("mystery", "g", null);
const bareEgg = item("bare-egg", "piece", fat(3));

describe("saturatedFatOf", () => {
  it("is zero and complete for an empty portion", () => {
    expect(saturatedFatOf([])).toEqual({
      grams: 0,
      complete: true,
      contributions: [],
      unknown: [],
    });
  });

  it("adds the grams of every ingredient, the richest first", () => {
    const result = saturatedFatOf([
      { entry: egg, quantity: 2 },
      { entry: butter, quantity: 20 },
    ]);
    expect(result.contributions).toEqual([
      { id: "butter", grams: 10 },
      { id: "egg", grams: 3 },
    ]);
    expect(result.grams).toBe(13);
    expect(result.complete).toBe(true);
  });

  it("says an unknown content is unknown, and does not count it as zero", () => {
    const result = saturatedFatOf([
      { entry: butter, quantity: 20 },
      { entry: unknownFat, quantity: 100 },
    ]);
    expect(result.unknown).toEqual([{ id: "mystery", reason: "content" }]);
    expect(result.complete).toBe(false);
    expect(result.grams).toBe(10);
  });

  it("says when a quantity cannot be converted to grams", () => {
    const result = saturatedFatOf([{ entry: bareEgg, quantity: 2 }]);
    expect(result.unknown).toEqual([{ id: "bare-egg", reason: "conversion" }]);
    expect(result.complete).toBe(false);
  });

  it("ignores a line with no quantity", () => {
    const result = saturatedFatOf([{ entry: unknownFat, quantity: 0 }]);
    expect(result.complete).toBe(true);
    expect(result.unknown).toEqual([]);
  });
});
