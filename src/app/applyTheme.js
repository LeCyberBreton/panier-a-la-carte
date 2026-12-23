import { shownTheme } from "../domain/appearance/theme.js";

// The colour of the browser bar, the background of each theme (tokens.css).
const BAR_COLOURS = { light: "#fff7ec", dark: "#1c1410" };
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Draws the screens in the theme chosen (THM-01): the theme of the tokens,
 * that of the browser controls and the colour of the browser bar. With
 * "system", follows the phone while it changes.
 * @param {string} choice "light", "dark" or "system".
 * @param {Window} [win] The window, for tests.
 * @returns {() => void} Stops following the phone.
 */
export function applyTheme(choice, win = window) {
  const query = win.matchMedia?.(DARK_QUERY);
  const draw = () => {
    const theme = shownTheme(choice, Boolean(query?.matches));
    const root = win.document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    win.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", BAR_COLOURS[theme]);
  };
  draw();
  if (choice !== "system" || !query?.addEventListener) {
    return () => {};
  }
  query.addEventListener("change", draw);
  return () => query.removeEventListener("change", draw);
}
