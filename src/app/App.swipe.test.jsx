import { fireEvent, render, screen } from "@testing-library/react";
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
  for (const id of ["shopping", "menus", "recipes", "journal", "backup"]) {
    await storage.tours.remember(id, "declined", 99);
  }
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

// A finger across the screen, from the middle, by dx pixels.
function swipe(target, dx) {
  const x = window.innerWidth / 2;
  fireEvent.touchStart(target, { touches: [{ clientX: x, clientY: 300 }] });
  fireEvent.touchEnd(target, {
    touches: [],
    changedTouches: [{ clientX: x + dx, clientY: 310 }],
  });
}

describe("changing page by swiping (UX-08)", () => {
  it("shows the next page after a swipe to the left", async () => {
    mount("#/shopping");
    const title = await screen.findByRole("heading", { level: 1 });
    swipe(title, -300);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Recipes" }),
    ).toBeVisible();
    expect(window.location.hash).toBe("#/recipes");
  });

  it("shows the page before after a swipe to the right", async () => {
    mount("#/menus");
    swipe(await screen.findByRole("heading", { level: 1 }), 300);
    expect(
      await screen.findByRole("heading", { level: 1, name: "This week" }),
    ).toBeVisible();
  });

  it("stays on a screen inside a page, and on a field", async () => {
    mount("#/menus/times");
    swipe(await screen.findByRole("heading", { level: 1 }), -300);
    expect(window.location.hash).toBe("#/menus/times");
    window.location.hash = "#/recipes";
    swipe(await screen.findByRole("searchbox"), -300);
    expect(window.location.hash).toBe("#/recipes");
  });
});
