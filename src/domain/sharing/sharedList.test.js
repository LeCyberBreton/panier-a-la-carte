import { describe, expect, it } from "vitest";

import { buildSharedList, sharedListFileName } from "./sharedList.js";

describe("shared list file", () => {
  it("wraps the tables with the list it comes from", () => {
    const file = buildSharedList(
      { listId: "l1", tables: { shoppingList: [] } },
      "2026-12-06T10:00:00.000Z",
    );
    expect(file).toEqual({
      format: "fodmap-app",
      version: 1,
      type: "shopping-list",
      exportedAt: "2026-12-06T10:00:00.000Z",
      listId: "l1",
      tables: { shoppingList: [] },
    });
  });

  it("is named after the week of the ISO calendar (JSN-03)", () => {
    const name = (...date) => sharedListFileName(new Date(...date));
    expect(name(2026, 11, 6)).toBe("courses-2026-S49.json.txt");
    // The first days of January can belong to the last week of the year before.
    expect(name(2027, 0, 1)).toBe("courses-2026-S53.json.txt");
    expect(name(2026, 0, 1)).toBe("courses-2026-S01.json.txt");
    expect(name(2024, 11, 30)).toBe("courses-2025-S01.json.txt");
  });
});
