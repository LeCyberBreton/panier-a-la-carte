import { afterEach, describe, expect, it, vi } from "vitest";

import {
  changeRecord,
  currentTime,
  deleteRecord,
  newRecord,
  randomId,
} from "./records.js";

const clock = (...times) => {
  const remaining = [...times];
  return () => remaining.shift();
};

describe("the current time", () => {
  afterEach(() => vi.useRealTimers());

  it("is later at each reading, even in the same millisecond", () => {
    vi.useFakeTimers({ now: Date.parse("2036-01-01T10:00:00.000Z") });
    expect([currentTime(), currentTime(), currentTime()]).toEqual([
      "2036-01-01T10:00:00.000Z",
      "2036-01-01T10:00:00.001Z",
      "2036-01-01T10:00:00.002Z",
    ]);
  });

  it("follows the clock of the device when it is set back", () => {
    vi.useFakeTimers({ now: Date.parse("2036-01-02T10:00:00.000Z") });
    currentTime();
    vi.setSystemTime(Date.parse("2036-01-02T09:00:00.000Z"));
    expect(currentTime()).toBe("2036-01-02T09:00:00.000Z");
  });
});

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
