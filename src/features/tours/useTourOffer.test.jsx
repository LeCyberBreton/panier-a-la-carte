import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTourOffer } from "./useTourOffer.js";

const tour = { id: "backup", version: 2 };
const repository = (record, overrides = {}) => ({
  get: vi.fn().mockResolvedValue(record),
  remember: vi.fn().mockResolvedValue(),
  ...overrides,
});
const offer = (repo) => renderHook(() => useTourOffer(repo, tour));

describe("useTourOffer", () => {
  it("offers nothing when the storage cannot be used", async () => {
    const { result } = offer(null);
    expect(result.current.offered).toBe(false);
    // Nothing is remembered either, and nothing breaks.
    act(() => result.current.settle("declined"));
    expect(result.current.offered).toBe(false);
  });

  it("offers a tour that was never answered", async () => {
    const { result } = offer(repository(null));
    await waitFor(() => expect(result.current.offered).toBe(true));
  });

  it("does not offer a tour that was seen or refused", async () => {
    const repo = repository({ state: "declined", version: 2 });
    const { result } = offer(repo);
    await waitFor(() => expect(repo.get).toHaveBeenCalledWith("backup"));
    expect(result.current.offered).toBe(false);
  });

  it("offers again a tour that has changed since it was answered", async () => {
    const { result } = offer(repository({ state: "seen", version: 1 }));
    await waitFor(() => expect(result.current.offered).toBe(true));
  });

  it("remembers the answer with the version, and stops offering", async () => {
    const repo = repository(null);
    const { result } = offer(repo);
    await waitFor(() => expect(result.current.offered).toBe(true));
    act(() => result.current.settle("declined"));
    expect(result.current.offered).toBe(false);
    expect(repo.remember).toHaveBeenCalledWith("backup", "declined", 2);
  });

  it("does not offer a tour whose answer cannot be read", async () => {
    const repo = repository(null, {
      get: vi.fn().mockRejectedValue(new Error("x")),
    });
    const { result } = offer(repo);
    await waitFor(() => expect(repo.get).toHaveBeenCalled());
    expect(result.current.offered).toBe(false);
  });

  it("stops offering even when the answer cannot be saved", async () => {
    const repo = repository(null, {
      remember: vi.fn().mockRejectedValue(new Error("full")),
    });
    const { result } = offer(repo);
    await waitFor(() => expect(result.current.offered).toBe(true));
    act(() => result.current.settle("seen"));
    expect(result.current.offered).toBe(false);
  });
});
