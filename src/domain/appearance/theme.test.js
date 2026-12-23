import { describe, expect, it } from "vitest";

import { shownTheme, themeOf } from "./theme.js";

describe("theme", () => {
  it("is light unless a known theme was chosen (THM-02)", () => {
    expect(themeOf(undefined)).toBe("light");
    expect(themeOf("pink")).toBe("light");
    expect(themeOf("dark")).toBe("dark");
  });

  it("follows the phone only when asked (THM-01)", () => {
    expect(shownTheme("light", true)).toBe("light");
    expect(shownTheme("dark", false)).toBe("dark");
    expect(shownTheme("system", true)).toBe("dark");
    expect(shownTheme("system", false)).toBe("light");
  });
});
