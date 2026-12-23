import { describe, expect, it } from "vitest";

import { parseSharedList } from "./parseSharedList.js";
import { buildSharedList } from "./sharedList.js";
import { isClockAhead } from "./clock.js";

const stamp = "2026-01-01T10:00:00.000Z";
const record = (id, extra) => ({
  id,
  createdAt: stamp,
  updatedAt: stamp,
  deletedAt: null,
  ...extra,
});
const file = (change = {}) => ({
  ...buildSharedList(
    {
      listId: "l1",
      tables: {
        shoppingList: [record("l1", { name: "Week", state: "open" })],
        shoppingItem: [
          record("a", {
            listId: "l1",
            label: "Apples",
            quantity: 2000,
            unit: "g",
            status: "todo",
            purchaseUpdatedAt: null,
          }),
        ],
        settings: [record("x", { language: "fr" })],
      },
    },
    stamp,
  ),
  ...change,
});
const parse = (value) => parseSharedList(JSON.stringify(value));

describe("shared list file", () => {
  it("reads the list, and keeps only its own tables (JSN-30)", () => {
    const { ok, shared } = parse(file());
    expect(ok).toBe(true);
    expect(shared.list.name).toBe("Week");
    expect(Object.keys(shared.tables).sort()).toEqual([
      "priceRecord",
      "product",
      "shoppingItem",
      "shoppingList",
      "store",
    ]);
    expect(shared.tables.shoppingItem[0].replacement).toBeNull();
  });

  it("refuses a backup, a damaged file and a newer version (JSN-14, JSN-15)", () => {
    expect(parse(file({ type: "backup" })).error.code).toBe("wrongType");
    expect(parse(file({ format: "other" })).error.code).toBe("wrongFormat");
    expect(parse(file({ version: 2 })).error.code).toBe("newerVersion");
    expect(parseSharedList("{ nope").error.code).toBe("notJson");
  });

  it("refuses a file without exactly one list", () => {
    const none = file();
    none.tables.shoppingList = [];
    expect(parse(none).error).toEqual({
      code: "invalidStructure",
      detail: "tables.shoppingList",
    });
    expect(parse(file({ listId: "" })).error.detail).toBe("listId");
  });

  it("refuses a file over 5 MB (JSN-10)", () => {
    const big = JSON.stringify(file({ padding: "x".repeat(5 * 1024 * 1024) }));
    expect(parseSharedList(big).error.code).toBe("tooLarge");
  });

  it("notices a clock ahead of this one", () => {
    const now = new Date("2026-01-01T10:00:00.000Z");
    expect(isClockAhead("2026-01-01T10:10:00.000Z", now)).toBe(true);
    expect(isClockAhead("2026-01-01T09:00:00.000Z", now)).toBe(false);
  });
});
