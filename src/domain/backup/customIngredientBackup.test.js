import { describe, expect, it } from "vitest";

import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-01T10:00:00.000Z";
const record = (extra = {}) => ({
  id: "c1",
  baseId: null,
  name: "My soup",
  aisle: "other",
  unit: "g",
  pieceWeightG: null,
  densityGPerMl: null,
  thresholds: { gos: { limitG: 4 }, lactose: { free: true } },
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const read = (...records) =>
  parseBackup(JSON.stringify(buildBackup({ customIngredient: records }, time)));

describe("the personal ingredients in a backup (CAT-07)", () => {
  it("restores an ingredient of the user's own and a correction", () => {
    const correction = record({
      id: "c2",
      baseId: "leaf",
      name: null,
      aisle: null,
      unit: null,
    });
    const result = read(record(), correction);
    expect(result.ok).toBe(true);
    expect(result.backup.tables.customIngredient).toEqual([
      record(),
      correction,
    ]);
  });

  it("points at a limit that is not valid", () => {
    const cases = [
      { thresholds: { sugar: { limitG: 1 } } },
      { thresholds: { gos: { limitG: -2 } } },
      { thresholds: { gos: { free: false } } },
      { thresholds: [] },
      { unit: "cup" },
      { aisle: "garage" },
    ];
    for (const change of cases) {
      const result = read(record(change));
      expect(result.ok, JSON.stringify(change)).toBe(false);
      expect(result.error.detail).toMatch(/^tables\.customIngredient\[0\]\./);
    }
  });
});
