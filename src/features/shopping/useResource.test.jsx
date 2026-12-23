import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useResource } from "./useResource.js";

afterEach(() => vi.unstubAllGlobals());

const deferred = () => {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
};

describe("useResource", () => {
  it("reads the data, then reads it again after a change", async () => {
    const load = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    const { result } = renderHook(() => useResource(load));
    await waitFor(() => expect(result.current.value).toBe(1));
    await act(() => result.current.run(() => Promise.resolve()));
    expect(result.current.value).toBe(2);
    expect(result.current.error).toBeNull();
  });

  it("reports a failed read and a failed change", async () => {
    const load = vi.fn().mockRejectedValue(new Error("read"));
    const { result } = renderHook(() => useResource(load));
    await waitFor(() => expect(result.current.error).toBe("load"));
    let kept;
    await act(async () => {
      kept = await result.current.run(() => Promise.reject(new Error("w")));
    });
    expect(kept).toBe(false);
    expect(result.current.error).toBe("save");
  });

  it("keeps the last read when an older one ends after it", async () => {
    const [first, second] = [deferred(), deferred()];
    const reads = { first: () => first.promise, second: () => second.promise };
    const { result, rerender } = renderHook(
      ({ of }) => useResource(reads[of]),
      {
        initialProps: { of: "first" },
      },
    );
    rerender({ of: "second" });
    await act(async () => second.resolve("new"));
    expect(result.current.value).toBe("new");
    await act(async () => first.resolve("old"));
    expect(result.current.value).toBe("new");
  });

  it("reads what the screen shows now after a change begun before", async () => {
    const reads = { a: async () => "a", b: async () => "b" };
    const { result, rerender } = renderHook(
      ({ of }) => useResource(reads[of]),
      {
        initialProps: { of: "a" },
      },
    );
    await waitFor(() => expect(result.current.value).toBe("a"));
    const change = deferred();
    const running = result.current.run(() => change.promise);
    rerender({ of: "b" });
    await waitFor(() => expect(result.current.value).toBe("b"));
    await act(async () => {
      change.resolve();
      await running;
    });
    expect(result.current.value).toBe("b");
  });

  it("drops what arrives after the screen is gone", async () => {
    // As at the end of a test file: React can no longer reach the window.
    const load = vi.fn().mockResolvedValue("data");
    const { result, unmount } = renderHook(() => useResource(load));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    const change = deferred();
    const running = result.current.run(() => change.promise);
    unmount();
    vi.stubGlobal("window", undefined);
    change.resolve();
    await expect(running).resolves.toBe(true);
  });
});
