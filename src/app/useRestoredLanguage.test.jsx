import { renderHook, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { createI18n } from "../i18n/createI18n.js";
import { useRestoredLanguage } from "./useRestoredLanguage.js";

function setup(shown, saved) {
  const i18n = createI18n(shown);
  const settings = {
    getLanguage: vi.fn().mockResolvedValue(saved),
    setLanguage: vi.fn().mockResolvedValue(),
  };
  const wrapper = ({ children }) => (
    <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
  );
  const { result } = renderHook(() => useRestoredLanguage(settings), {
    wrapper,
  });
  return { i18n, settings, reload: result.current };
}

describe("useRestoredLanguage", () => {
  it("switches to the language that a restore brought back", async () => {
    const { i18n, reload, settings } = setup("fr", "en");
    await reload();
    await waitFor(() => expect(i18n.resolvedLanguage).toBe("en"));
    expect(settings.setLanguage).not.toHaveBeenCalled();
  });

  it("changes nothing when the saved language is the one shown", async () => {
    const { i18n, reload, settings } = setup("fr", "fr");
    await reload();
    expect(i18n.resolvedLanguage).toBe("fr");
    expect(settings.setLanguage).not.toHaveBeenCalled();
  });

  it("saves the language shown when none is saved any more", async () => {
    const { reload, settings } = setup("fr", null);
    await reload();
    expect(settings.setLanguage).toHaveBeenCalledWith("fr");
  });

  it("does not trust a saved language it cannot display", async () => {
    const { i18n, reload, settings } = setup("en", "de");
    await reload();
    expect(i18n.resolvedLanguage).toBe("en");
    expect(settings.setLanguage).toHaveBeenCalledWith("en");
  });
});
