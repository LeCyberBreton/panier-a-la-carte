import { renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useImport } from "../features/backup/useImport.js";
import { useRecipeBackup } from "../features/recipes/backup/useRecipeBackup.js";
import { useReceive } from "../features/sharing/receive/useReceive.js";
import { useTourOffer } from "../features/tours/useTourOffer.js";
import { useSavedLanguage } from "./useSavedLanguage.js";

const TOUR = { id: "menus", version: 1 };

afterEach(() => vi.unstubAllGlobals());

// React needs the window to show anything: without it, a change made to a
// screen already gone is an error instead of being silent.
it.each([
  ["a guided tour", (read) => useTourOffer({ get: read }, TOUR)],
  ["the language", (read) => useSavedLanguage({ setLanguage: read }, "en")],
  ["an import to undo", (read) => useImport({ canUndo: read }, vi.fn())],
  ["a merge to undo", (read) => useReceive({ canUndo: read })],
  [
    "the last backup of the recipes",
    (read) => useRecipeBackup({ getRecipeBackup: read }),
  ],
])("changes nothing when %s is read after the end", async (_, useRead) => {
  const { promise, resolve } = Promise.withResolvers();
  const errors = [];
  const settled = [];
  // Follows what the screen does with the answer, to see its errors.
  const read = () => ({
    then: (...done) => {
      const next = promise.then(...done);
      settled.push(next.catch((error) => errors.push(error)));
      return next.catch(() => {});
    },
  });
  const { unmount } = renderHook(() => useRead(read));
  unmount();
  vi.stubGlobal("window", undefined);
  resolve({});
  await promise;
  await Promise.all(settled);
  await new Promise((done) => setTimeout(done));
  expect(settled).not.toHaveLength(0);
  expect(errors).toEqual([]);
});
