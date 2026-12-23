import { afterEach, describe, expect, it, vi } from "vitest";

import { applyTheme } from "./applyTheme.js";

// A phone in dark mode, which can change while the application is open.
function darkPhone() {
  const query = { matches: true, listeners: [] };
  query.addEventListener = (_, listener) => query.listeners.push(listener);
  query.removeEventListener = vi.fn();
  const win = { document, matchMedia: () => query };
  return { query, win };
}

afterEach(() => {
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = "";
});

describe("applyTheme", () => {
  it("draws the theme chosen, whatever the phone (THM-01)", () => {
    const { win } = darkPhone();
    document.head.innerHTML = '<meta name="theme-color" content="">';
    applyTheme("light", win);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(document.querySelector('meta[name="theme-color"]').content).toBe(
      "#fff7ec",
    );
  });

  it("follows the phone while it changes, when asked", () => {
    const { query, win } = darkPhone();
    const stop = applyTheme("system", win);
    expect(document.documentElement.dataset.theme).toBe("dark");
    query.matches = false;
    query.listeners.forEach((listener) => listener());
    expect(document.documentElement.dataset.theme).toBe("light");
    stop();
    expect(query.removeEventListener).toHaveBeenCalled();
  });
});
