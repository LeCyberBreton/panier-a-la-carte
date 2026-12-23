import { render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18n } from "../i18n/createI18n.js";
import english from "../i18n/en/common.json";
import french from "../i18n/fr/common.json";
import { App } from "./App.jsx";

// Offline support needs a real browser; UpdatePrompt has its own tests.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

const fakeSettings = (setLanguage) => ({
  setLanguage,
  getPriceThreshold: vi.fn().mockResolvedValue(1),
  getHouseholdBudget: vi.fn().mockResolvedValue(null),
});

function renderApp(language, storage) {
  const i18n = createI18n(language);
  render(
    <I18nextProvider i18n={i18n}>
      <App storage={storage} />
    </I18nextProvider>,
  );
  return i18n;
}

function pickLanguage(code) {
  const select = screen.getByRole("combobox", { name: /Langue|Language/ });
  select.value = code;
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("App", () => {
  // Settings, backup and information each have a screen of the household.
  beforeEach(() => {
    window.location.hash = "#/household/settings";
  });

  const about = () => {
    window.location.hash = "#/household/about";
  };

  it("shows the texts of the starting language", () => {
    about();
    renderApp("fr");
    expect(screen.getByText(french.app.tagline)).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("fr");
  });

  it("changes every text when the user picks another language", async () => {
    renderApp("fr");
    pickLanguage("en");
    await waitFor(() =>
      expect(
        screen.getByText(english.household.sections.settings.lead),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByText(french.household.sections.settings.lead),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText(english.language.label)).toHaveValue("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("shows the version number", () => {
    about();
    renderApp("en");
    expect(screen.getByText(/^Version \d+\.\d+\.\d+$/)).toBeInTheDocument();
  });

  it("gives the licences and links the notices of the libraries", () => {
    about();
    renderApp("fr");
    expect(screen.getByText(french.app.licence)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: french.app.libraries }),
    ).toHaveAttribute("href", "/licences.txt");
  });

  it("keeps the language the user picks", async () => {
    const settings = fakeSettings(vi.fn().mockResolvedValue());
    renderApp("fr", { settings, issue: null, nearlyFull: false });
    await waitFor(() =>
      expect(settings.setLanguage).toHaveBeenCalledWith("fr"),
    );
    pickLanguage("en");
    await waitFor(() =>
      expect(settings.setLanguage).toHaveBeenCalledWith("en"),
    );
  });

  it("tells the user when the choice could not be kept", async () => {
    const settings = fakeSettings(vi.fn().mockRejectedValue(new Error("full")));
    renderApp("en", { settings, issue: null, nearlyFull: false });
    expect(
      await screen.findByText(english.storage.saveFailed),
    ).toBeInTheDocument();
  });

  it("offers the backup only when the storage works", () => {
    window.location.hash = "#/household/backup";
    const backup = {
      canUndo: vi.fn().mockResolvedValue(false),
      readAll: vi.fn(),
    };
    renderApp("en", { settings: null, backup, issue: null, nearlyFull: false });
    expect(
      screen.getByRole("heading", { name: english.backup.title }),
    ).toBeInTheDocument();
  });

  it("hides the backup when the storage cannot be used", () => {
    window.location.hash = "#/household";
    renderApp("en");
    expect(
      screen.queryByRole("link", { name: /^Backup/ }),
    ).not.toBeInTheDocument();
  });

  it("warns when the browser cannot keep the data", () => {
    const storage = {
      settings: null,
      issue: { kind: "unavailable" },
      nearlyFull: false,
    };
    renderApp("en", storage);
    expect(screen.getByText(english.storage.unavailable)).toBeInTheDocument();
  });
});
