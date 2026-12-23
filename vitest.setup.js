import "@testing-library/jest-dom/vitest";
// An in-memory IndexedDB, so that the data layer is tested for real.
import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// The tests of the menus use the week of Monday 2026-12-07, and today is that
// Monday: no day of it is past, whatever the real date is.
vi.mock("./src/domain/menus/today.js", () => ({
  today: vi.fn(() => "2026-12-07"),
}));

// jsdom has no layout engine: these two browser functions are replaced.
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  window.matchMedia = vi.fn(() => ({ matches: false }));
});

// Testing Library only cleans up by itself when test globals are enabled.
afterEach(cleanup);
