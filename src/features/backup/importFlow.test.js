import { describe, expect, it } from "vitest";

import { INITIAL_IMPORT, importReducer } from "./importFlow.js";

const run = (state, ...actions) => actions.reduce(importReducer, state);

describe("importReducer", () => {
  it("starts idle, with nothing to undo", () => {
    expect(INITIAL_IMPORT).toEqual({ step: "idle", canUndo: false });
  });

  it("shows a preview, merging by default", () => {
    const state = run(INITIAL_IMPORT, {
      type: "checked",
      parsed: { tables: {} },
      local: {},
    });
    expect(state).toMatchObject({ step: "preview", mode: "merge" });
  });

  it("changes the way to restore without leaving the preview", () => {
    const state = run(
      INITIAL_IMPORT,
      { type: "checked", parsed: {}, local: {} },
      { type: "mode", mode: "replace" },
    );
    expect(state).toMatchObject({ step: "preview", mode: "replace" });
  });

  it("reports a refusal and goes back to idle on reset", () => {
    const failed = run(INITIAL_IMPORT, {
      type: "failed",
      error: { code: "notJson" },
    });
    expect(failed).toMatchObject({ step: "error", error: { code: "notJson" } });
    expect(importReducer(failed, { type: "reset" }).step).toBe("idle");
  });

  it("offers the undo after an import, and removes it after the undo", () => {
    const done = run(INITIAL_IMPORT, { type: "applied" });
    expect(done).toEqual({ step: "done", canUndo: true });
    expect(importReducer(done, { type: "undone" })).toEqual({
      step: "undone",
      canUndo: false,
    });
  });

  it("keeps an undo that is available when the user cancels a preview", () => {
    const state = run(
      INITIAL_IMPORT,
      { type: "canUndo", value: true },
      { type: "checked", parsed: {}, local: {} },
      { type: "reset" },
    );
    expect(state).toEqual({ step: "idle", canUndo: true });
  });

  it("ignores an action it does not know", () => {
    expect(importReducer(INITIAL_IMPORT, { type: "other" })).toBe(
      INITIAL_IMPORT,
    );
  });
});
