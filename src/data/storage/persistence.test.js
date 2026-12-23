import { describe, expect, it, vi } from "vitest";

import { isStorageNearlyFull, requestPersistence } from "./persistence.js";

describe("requestPersistence", () => {
  it("does not ask again when the storage is already persistent", async () => {
    const storage = { persisted: async () => true, persist: vi.fn() };
    expect(await requestPersistence(storage)).toBe("granted");
    expect(storage.persist).not.toHaveBeenCalled();
  });

  it("reports what the browser answers", async () => {
    const answer = (value) => ({
      persisted: async () => false,
      persist: async () => value,
    });
    expect(await requestPersistence(answer(true))).toBe("granted");
    expect(await requestPersistence(answer(false))).toBe("denied");
  });

  it("copes with a browser that cannot answer", async () => {
    expect(await requestPersistence(undefined)).toBe("unsupported");
    expect(await requestPersistence({})).toBe("unsupported");
  });
});

describe("isStorageNearlyFull", () => {
  const estimate = (usage, quota) => ({
    estimate: async () => ({ usage, quota }),
  });

  it("warns from 90 % of the quota", async () => {
    expect(await isStorageNearlyFull(estimate(89, 100))).toBe(false);
    expect(await isStorageNearlyFull(estimate(90, 100))).toBe(true);
  });

  it("does not warn when the browser cannot tell", async () => {
    expect(await isStorageNearlyFull(undefined)).toBe(false);
    expect(await isStorageNearlyFull(estimate(5, 0))).toBe(false);
    expect(await isStorageNearlyFull(estimate(undefined, undefined))).toBe(
      false,
    );
  });
});
