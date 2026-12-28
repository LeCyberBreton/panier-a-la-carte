import { render, screen, within } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
});

afterEach(() => {
  vi.unstubAllEnvs();
  return Dexie.delete(`pac-${mode}`);
});

const mount = (hash, language = "fr", props = { storage }) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App {...props} />
    </I18nextProvider>,
  );
};

describe("the legal notice and the privacy page (DRO-001, DRO-002)", () => {
  it.each(["shopping", "menus", "recipes", "journal", "household"])(
    "are linked from the page %s",
    async (page) => {
      mount(`#/${page}`);
      const links = within(
        await screen.findByRole("navigation", { name: "Informations légales" }),
      );
      expect(
        links.getByRole("link", { name: "Mentions légales" }),
      ).toHaveAttribute("href", "#/household/legal");
      expect(links.getByRole("link", { name: "Vie privée" })).toHaveAttribute(
        "href",
        "#/household/privacy",
      );
    },
  );

  it.each([
    ["fr", "legal", "Mentions légales", "Hébergeur"],
    ["en", "legal", "Legal notice", "Host"],
    ["fr", "privacy", "Vie privée", "Vos droits"],
    ["en", "privacy", "Privacy", "Your rights"],
  ])("show in %s the page %s", (language, name, title, part) => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "contact@example.com");
    mount(`#/household/${name}`, language);
    expect(
      screen.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: part })).toBeVisible();
    expect(
      screen.getByRole("link", { name: "contact@example.com" }),
    ).toHaveAttribute("href", "mailto:contact@example.com");
  });

  it.each([
    ["fr", /signaler les connexions au site qui échouent/],
    ["en", /report to it the connections to the site that fail/],
  ])("tell in %s about the network error reports of the host", (lng, text) => {
    mount("#/household/privacy", lng);
    expect(screen.getByText(text)).toBeVisible();
  });

  it("say that the contact address is missing rather than show nothing", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "");
    mount("#/household/legal");
    expect(screen.getByText(/adresse de contact n’est pas/)).toBeVisible();
  });

  it("can be read when the storage is unavailable", () => {
    mount("#/household/privacy", "fr", {});
    expect(
      screen.getByRole("heading", { level: 1, name: "Vie privée" }),
    ).toBeVisible();
  });
});
