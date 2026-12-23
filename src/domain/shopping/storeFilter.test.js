import { describe, expect, it } from "vitest";

import { itemsForStore, storeOf } from "./storeFilter.js";

const stores = [{ id: "a" }, { id: "b" }];
const items = [
  { id: "1", storeId: "a" },
  { id: "2", storeId: "b" },
  { id: "3", storeId: null },
  { id: "4", storeId: "removed" },
];
const ids = (found) => found.map(({ id }) => id);

describe("storeOf", () => {
  it("ignores a store that no longer exists", () => {
    expect(storeOf(items[0], stores)).toEqual({ id: "a" });
    expect(storeOf(items[3], stores)).toBeNull();
  });
});

describe("itemsForStore", () => {
  it("shows everything for all stores", () => {
    expect(itemsForStore(items, null, stores)).toEqual(items);
  });

  it("shows the items of the store and those of none (CRS-23)", () => {
    expect(ids(itemsForStore(items, stores[0], stores))).toEqual([
      "1",
      "3",
      "4",
    ]);
  });
});
