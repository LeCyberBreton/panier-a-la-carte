import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DOUBLE_TAP_MS, useOnce } from "./useOnce.js";

const once = (...options) =>
  renderHook(() => useOnce(...options)).result.current;

describe("an action done once for a double tap", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("ignores a call while the one before is under way", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const action = vi.fn(() => promise);
    const tap = once(action);
    const first = tap("a");
    vi.advanceTimersByTime(5000);
    expect(await tap("b")).toBeUndefined();
    resolve(true);
    expect(await first).toBe(true);
    expect(action.mock.calls).toEqual([["a"]]);
  });

  it("ignores a call just after the end when asked to, then listens again", async () => {
    const action = vi.fn().mockResolvedValue(true);
    const tap = once(action, DOUBLE_TAP_MS);
    await tap();
    vi.advanceTimersByTime(300);
    await tap();
    expect(action).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(300);
    await tap();
    expect(action).toHaveBeenCalledTimes(2);
  });

  it("can be tried again at once after a failure", async () => {
    const action = vi.fn().mockRejectedValueOnce(new Error("no"));
    const tap = once(action);
    await expect(tap()).rejects.toThrow("no");
    await tap();
    expect(action).toHaveBeenCalledTimes(2);
  });
});
