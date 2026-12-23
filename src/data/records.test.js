import { describe, expect, it } from "vitest";

import { changeRecord, deleteRecord, newRecord, randomId } from "./records.js";

const clock = (...times) => {
  const remaining = [...times];
  return () => remaining.shift();
};

describe("records", () => {
  it("never reuses an identifier", () => {
    const ids = new Set(Array.from({ length: 1000 }, randomId));
    expect(ids.size).toBe(1000);
  });

  it("gives every record the common fields", () => {
    const record = newRecord(
      { name: "a" },
      { now: clock("2026-01-01T00:00Z") },
    );
    expect(record).toMatchObject({
      name: "a",
      createdAt: "2026-01-01T00:00Z",
      updatedAt: "2026-01-01T00:00Z",
      deletedAt: null,
    });
    expect(record.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("refreshes only the update date when a record changes", () => {
    const record = newRecord({ n: 1 }, { now: clock("t1") });
    const changed = changeRecord(record, { n: 2 }, clock("t2"));
    expect(changed).toMatchObject({ n: 2, createdAt: "t1", updatedAt: "t2" });
    expect(changed.id).toBe(record.id);
    expect(record.n).toBe(1);
  });

  it("keeps a deleted record, marked as deleted", () => {
    const record = newRecord({ n: 1 }, { now: clock("t1") });
    expect(deleteRecord(record, clock("t2"))).toMatchObject({
      n: 1,
      updatedAt: "t2",
      deletedAt: "t2",
    });
  });
});
