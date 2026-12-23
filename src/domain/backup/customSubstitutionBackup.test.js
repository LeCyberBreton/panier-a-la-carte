import { describe, expect, it } from "vitest";

import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-01T10:00:00.000Z";
const record = (extra = {}) => ({
  id: "s1",
  fromId: "leaf",
  toId: "stem",
  ratio: 0.5,
  role: "aromatic",
  note: "Chopped",
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const read = (...records) =>
  parseBackup(
    JSON.stringify(buildBackup({ customSubstitution: records }, time)),
  );

describe("the personal substitutions in a backup", () => {
  it("restores them, with or without a note", () => {
    const bare = record({ id: "s2", note: null });
    const result = read(record(), bare);
    expect(result.ok).toBe(true);
    expect(result.backup.tables.customSubstitution).toEqual([record(), bare]);
  });

  it("points at a substitution that is not valid", () => {
    const cases = [
      { ratio: 0 },
      { ratio: "2" },
      { role: "magic" },
      { fromId: "" },
      { toId: null },
    ];
    for (const change of cases) {
      const result = read(record(change));
      expect(result.ok, JSON.stringify(change)).toBe(false);
      expect(result.error.detail).toMatch(/^tables\.customSubstitution\[0\]\./);
    }
  });
});
