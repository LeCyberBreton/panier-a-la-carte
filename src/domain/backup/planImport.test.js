import { describe, expect, it } from "vitest";

import { planImport } from "./planImport.js";

const record = (id, updatedAt, extra = {}) => ({
  id,
  language: "fr",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt,
  deletedAt: null,
  ...extra,
});
const deleted = (id, updatedAt) =>
  record(id, updatedAt, { deletedAt: updatedAt });
const early = "2026-02-01T00:00:00.000Z";
const late = "2026-03-01T00:00:00.000Z";
const merge = (local, incoming) =>
  planImport({ settings: local }, { settings: incoming }, "merge");
const replace = (local, incoming) =>
  planImport({ settings: local }, { settings: incoming }, "replace");

describe("planImport, merging", () => {
  it("adds what the device does not have", () => {
    const plan = merge([], [record("a", early)]);
    expect(plan.tables.settings.writes).toEqual([record("a", early)]);
    expect(plan.summary).toMatchObject({ added: 1, changed: 0, deleted: 0 });
  });

  it("lets the most recent version win (JSN-21)", () => {
    const newer = record("a", late, { language: "en" });
    const plan = merge([record("a", early)], [newer]);
    expect(plan.tables.settings.writes).toEqual([newer]);
    expect(plan.summary.changed).toBe(1);
  });

  it("keeps the local version when the file is older or equal (JSN-23)", () => {
    expect(merge([record("a", late)], [record("a", early)]).isEmpty).toBe(true);
    expect(merge([record("a", early)], [record("a", early)]).isEmpty).toBe(
      true,
    );
  });

  it("applies a deletion that is more recent", () => {
    const plan = merge([record("a", early)], [deleted("a", late)]);
    expect(plan.tables.settings.writes).toEqual([deleted("a", late)]);
    expect(plan.summary).toMatchObject({ changed: 0, deleted: 1 });
  });

  it("keeps an item deleted here when an older file still has it", () => {
    const plan = merge([deleted("a", late)], [record("a", early)]);
    expect(plan.isEmpty).toBe(true);
  });

  it("brings an item back when the file has a newer live version", () => {
    const plan = merge([deleted("a", early)], [record("a", late)]);
    expect(plan.summary).toMatchObject({ changed: 1, deleted: 0 });
  });

  it("writes a deletion of an unknown item without counting it", () => {
    const plan = merge([], [deleted("a", late)]);
    expect(plan.tables.settings.writes).toHaveLength(1);
    expect(plan.summary).toEqual({
      added: 0,
      changed: 0,
      deleted: 0,
      removed: 0,
    });
  });

  it("never removes anything", () => {
    const plan = merge([record("b", early)], [record("a", early)]);
    expect(plan.tables.settings.removals).toEqual([]);
  });

  it("changes nothing the second time the same file is imported", () => {
    const incoming = [record("a", early), deleted("b", late)];
    const first = merge([], incoming);
    const second = merge(first.tables.settings.writes, incoming);
    expect(second.isEmpty).toBe(true);
  });

  it("copes with a table the file does not have", () => {
    const plan = planImport({ settings: [record("a", early)] }, {}, "merge");
    expect(plan.isEmpty).toBe(true);
  });
});

describe("planImport, replacing", () => {
  it("removes what the file does not have", () => {
    const plan = replace(
      [record("a", early), record("b", early)],
      [record("a", early)],
    );
    expect(plan.tables.settings).toEqual({ writes: [], removals: ["b"] });
    expect(plan.summary).toMatchObject({ removed: 1, added: 0 });
  });

  it("takes the file even when the device has a newer version", () => {
    const older = record("a", early, { language: "en" });
    const plan = replace([record("a", late)], [older]);
    expect(plan.tables.settings.writes).toEqual([older]);
    expect(plan.summary.changed).toBe(1);
  });

  it("adds what the device lacks", () => {
    const plan = replace([], [record("a", early), deleted("b", early)]);
    expect(plan.summary).toMatchObject({ added: 1, deleted: 0 });
    expect(plan.tables.settings.writes).toHaveLength(2);
  });

  it("does not count a deleted item that goes away as removed", () => {
    const plan = replace([deleted("a", early)], []);
    expect(plan.summary.removed).toBe(0);
    expect(plan.tables.settings.removals).toEqual(["a"]);
  });

  it("has nothing to do when both sides are the same", () => {
    expect(replace([record("a", early)], [record("a", early)]).isEmpty).toBe(
      true,
    );
  });
});

describe("planImport, items", () => {
  const items = (local, incoming, mode) =>
    planImport({ shoppingItem: local }, { shoppingItem: incoming }, mode);
  const todo = record("a", early, { status: "todo", purchaseUpdatedAt: null });
  const taken = { ...todo, status: "taken", purchaseUpdatedAt: late };

  it("brings a tick that left the content untouched (JSN-22)", () => {
    const plan = items([todo], [taken], "merge");
    expect(plan.tables.shoppingItem.writes).toEqual([taken]);
    expect(plan.summary.changed).toBe(1);
    expect(items([taken], [todo], "merge").isEmpty).toBe(true);
  });

  it("restores a former purchase when everything is replaced", () => {
    const plan = items([taken], [todo], "replace");
    expect(plan.tables.shoppingItem.writes).toEqual([todo]);
  });
});
