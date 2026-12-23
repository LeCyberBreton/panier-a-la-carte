/**
 * The theme of the screens (THM-01): light, dark, or the one of the phone.
 * Light unless the user chooses (THM-02).
 */
export const THEMES = ["light", "dark", "system"];

export const DEFAULT_THEME = "light";

/**
 * @param {unknown} value A saved value, maybe missing or unknown.
 * @returns {"light"|"dark"|"system"} The theme to use.
 */
export const themeOf = (value) =>
  THEMES.includes(value) ? value : DEFAULT_THEME;

/**
 * @param {string} choice The theme chosen.
 * @param {boolean} phoneIsDark Whether the phone is in its dark mode.
 * @returns {"light"|"dark"} The theme to draw.
 */
export const shownTheme = (choice, phoneIsDark) => {
  const theme = themeOf(choice);
  if (theme === "system") {
    return phoneIsDark ? "dark" : "light";
  }
  return theme;
};
