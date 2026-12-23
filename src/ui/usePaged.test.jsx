import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaged } from "./usePaged.js";

const items = Array.from({ length: 45 }, (_, index) => index);

describe("usePaged", () => {
  it("shows the first items and says how many are left (LIS-01)", () => {
    const { result } = renderHook(() => usePaged(items, 20));
    expect(result.current.shown).toHaveLength(20);
    expect(result.current.rest).toBe(25);
  });

  it("shows the next ones on request, up to the end", () => {
    const { result } = renderHook(() => usePaged(items, 20));
    act(() => result.current.more());
    act(() => result.current.more());
    expect(result.current.shown).toEqual(items);
    expect(result.current.rest).toBe(0);
  });

  it("shows a short list whole", () => {
    const { result } = renderHook(() => usePaged([1, 2], 20));
    expect(result.current).toMatchObject({ shown: [1, 2], rest: 0 });
  });
});
