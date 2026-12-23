import { describe, expect, it, vi } from "vitest";

import {
  MAX_BACKUP_BYTES,
  buildBackup,
} from "../../domain/backup/backupFormat.js";
import { createImportActions } from "./importActions.js";

const time = "2026-12-01T10:00:00.000Z";
const validText = JSON.stringify(buildBackup({ settings: [] }, time));

function setup(overrides = {}) {
  const backup = {
    readAll: vi.fn().mockResolvedValue({ settings: [] }),
    apply: vi.fn().mockResolvedValue(),
    undoLast: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
  const dispatch = vi.fn();
  const onDataChanged = vi.fn().mockResolvedValue();
  return {
    backup,
    dispatch,
    onDataChanged,
    ...createImportActions(backup, onDataChanged, dispatch),
  };
}

describe("import actions", () => {
  it("shows a preview for a readable backup", async () => {
    const { check, dispatch } = setup();
    await check(validText);
    expect(dispatch).toHaveBeenCalledWith({
      type: "checked",
      parsed: {
        exportedAt: time,
        tables: {
          settings: [],
          shoppingList: [],
          shoppingItem: [],
          store: [],
          aisleMemory: [],
          product: [],
          priceRecord: [],
          recurringItem: [],
          customIngredient: [],
          customSubstitution: [],
          recipe: [],
          person: [],
          week: [],
          checkout: [],
        },
      },
      local: { settings: [] },
    });
  });

  it("reports why a text is refused, without reading the database", async () => {
    const { check, dispatch, backup } = setup();
    await check("not json");
    expect(dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "notJson" },
    });
    expect(backup.readAll).not.toHaveBeenCalled();
  });

  it("reports a database that cannot be read", async () => {
    const { check, dispatch } = setup({
      readAll: vi.fn().mockRejectedValue(new Error("closed")),
    });
    await check(validText);
    expect(dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "readFailed" },
    });
  });

  it("refuses a file over the limit before reading it", async () => {
    const { checkFile, dispatch } = setup();
    const text = vi.fn();
    await checkFile({ size: MAX_BACKUP_BYTES + 1, text });
    expect(text).not.toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "tooLarge" },
    });
  });

  it("reads a file and checks its text", async () => {
    const { checkFile, dispatch } = setup();
    await checkFile({ size: 10, text: async () => validText });
    expect(dispatch.mock.calls[0][0].type).toBe("checked");
  });

  it("reports a file that cannot be read", async () => {
    const { checkFile, dispatch } = setup();
    const text = async () => {
      throw new Error("denied");
    };
    await checkFile({ size: 10, text });
    expect(dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "readFailed" },
    });
  });

  it("applies a plan, tells the screen, then reports it", async () => {
    const { apply, backup, onDataChanged, dispatch } = setup();
    const plan = { tables: {} };
    await apply(plan);
    expect(backup.apply).toHaveBeenCalledWith(plan);
    expect(onDataChanged).toHaveBeenCalledOnce();
    expect(dispatch).toHaveBeenCalledWith({ type: "applied" });
  });

  it("reports a restore that fails, and does not claim success", async () => {
    const { apply, onDataChanged, dispatch } = setup({
      apply: vi.fn().mockRejectedValue(new Error("full")),
    });
    await apply({ tables: {} });
    expect(onDataChanged).not.toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "applyFailed" },
    });
  });

  it("undoes the last import, and reports an undo that fails", async () => {
    const working = setup();
    await working.undo();
    expect(working.dispatch).toHaveBeenCalledWith({ type: "undone" });

    const broken = setup({
      undoLast: vi.fn().mockRejectedValue(new Error("x")),
    });
    await broken.undo();
    expect(broken.dispatch).toHaveBeenCalledWith({
      type: "failed",
      error: { code: "undoFailed" },
    });
  });
});
