import { describe, expect, it } from "vitest";

import { compareLines } from "./lines.js";

const item = (id, extra = {}) => ({
  id,
  listId: "mine",
  label: id,
  quantity: 300,
  unit: "g",
  status: "todo",
  replacement: null,
  priceRecordIds: [],
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
  purchaseUpdatedAt: null,
  deletedAt: null,
  ...extra,
});

const effects = (local, incoming) =>
  compareLines(local, incoming).map(({ id, effect, checked }) => [
    id,
    effect,
    checked,
  ]);
const later = "2026-02-01T10:00:00.000Z";

describe("received lines", () => {
  it("adds an unknown line, checked", () => {
    expect(effects([], [item("a")])).toEqual([["a", "new", true]]);
  });

  it("leaves an identical line alone, unchecked", () => {
    expect(effects([item("a")], [item("a")])).toEqual([["a", "same", false]]);
  });

  it("updates a line when the received version is more recent", () => {
    const received = item("a", { quantity: 500, updatedAt: later });
    expect(effects([item("a")], [received])).toEqual([["a", "changed", true]]);
  });

  it("keeps the local version when it is more recent, unchecked", () => {
    const local = item("a", { updatedAt: later });
    expect(effects([local], [item("a", { quantity: 100 })])).toEqual([
      ["a", "kept", false],
    ]);
  });

  it("deletes only if the user checks the line", () => {
    const received = item("a", { updatedAt: later, deletedAt: later });
    expect(effects([item("a")], [received])).toEqual([["a", "deleted", false]]);
  });

  it("says nothing about a deletion that changes nothing", () => {
    const gone = item("a", { updatedAt: later, deletedAt: later });
    expect(effects([], [gone])).toEqual([]);
    expect(effects([item("a", { deletedAt: later })], [gone])).toEqual([]);
  });

  it("merges a purchase made elsewhere apart from the content (JSN-22)", () => {
    const received = item("a", {
      status: "taken",
      purchaseUpdatedAt: later,
    });
    const [line] = compareLines([item("a")], [received]);
    expect(line.effect).toBe("changed");
    expect(line.merged).toMatchObject({ status: "taken", quantity: 300 });
  });
});
