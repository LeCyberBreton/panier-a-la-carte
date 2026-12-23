import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  await storage.tours.remember("backup", "declined", 1);
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const layer = (container) =>
  container.querySelector("div[aria-hidden='true'][class*='backdrop']");

describe("App, illustrated backgrounds", () => {
  it("draws the background of the page, subtle by default (FND-05)", async () => {
    const { container } = mount("#/household/settings");
    expect(layer(container).className).toMatch(/household/);
    expect(layer(container).className).toMatch(/subtle/);
    expect(await screen.findByRole("radio", { name: "Subtle" })).toBeChecked();
  });

  it("keeps the strength chosen, and none gives a plain screen", async () => {
    const { container, unmount } = mount("#/household/settings");
    fireEvent.click(await screen.findByRole("radio", { name: "None" }));
    expect(layer(container)).toBeNull();
    await waitFor(async () =>
      expect(await storage.settings.getBackdrop()).toBe("none"),
    );
    unmount();
    const again = mount("#/menus");
    await waitFor(() => expect(layer(again.container)).toBeNull());
  });

  it("follows a stronger choice on every page", async () => {
    await storage.settings.setBackdrop("normal");
    const { container } = mount("#/recipes");
    await waitFor(() => expect(layer(container).className).toMatch(/normal/));
    expect(layer(container).className).toMatch(/recipes/);
  });

  it("is light by default, and keeps the theme chosen (THM-01, THM-02)", async () => {
    mount("#/household/settings");
    expect(await screen.findByRole("radio", { name: "Light" })).toBeChecked();
    expect(document.documentElement.dataset.theme).toBe("light");
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    await waitFor(async () =>
      expect(await storage.settings.getTheme()).toBe("dark"),
    );
  });
});
