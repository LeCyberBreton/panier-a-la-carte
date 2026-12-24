import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { MENUS_TOUR } from "../features/menus/menusTour.js";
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

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash = "#/menus/2026-12-07", language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const button = (name) => screen.getByRole("button", { name });
const main = () => document.querySelector("main");
const active = (target) =>
  expect(document.querySelector(`[data-tour="${target}"]`)).toHaveAttribute(
    "data-tour-active",
    "true",
  );

describe("the tour of the menus (VIS)", () => {
  it("is marked until it is seen, and offers nothing in the page (VIS-10, ALG-01)", async () => {
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Help, guided tour: the menus, new",
      }),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(async () =>
      expect(await storage.tours.get("menus")).toMatchObject({
        state: "seen",
        version: MENUS_TOUR.version,
      }),
    );
    unmount();
    mount();
    await screen.findByRole("button", {
      name: "Help, guided tour: the menus",
    });
  });

  it("is marked again for someone who saw an older version (VIS-10)", async () => {
    await storage.tours.remember("menus", "declined", 1);
    mount();
    expect(
      await screen.findByRole("button", {
        name: "Help, guided tour: the menus, new",
      }),
    ).toBeVisible();
  });

  it("points at each part of a week in six steps and changes no data", async () => {
    const alex = await storage.people.create({ name: "Alex" });
    await storage.weeks.create("2026-12-07", [alex.id]);
    const before = await storage.weeks.forMonday("2026-12-07");
    mount();
    await screen.findByRole("button", { name: "Pick the missing meals" });
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    expect(main()).toHaveAttribute("inert");
    expect(screen.getByText("Step 1 of 6")).toBeVisible();
    active("menus-planned");
    for (const target of ["menus-days", "menus-more", null, "menus-list"]) {
      fireEvent.click(button("Next"));
      if (target) {
        active(target);
      }
    }
    fireEvent.click(button("Next"));
    expect(screen.getByText("Step 6 of 6")).toBeVisible();
    expect(screen.getByText("A help, not a medical opinion")).toBeVisible();
    fireEvent.click(button("Finish"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(main()).not.toHaveAttribute("inert");
    expect(await storage.weeks.forMonday("2026-12-07")).toEqual(before);
  });

  it("ends by itself when the person opens a meal, and is in French", async () => {
    await storage.people.create({ name: "Alex" });
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    window.location.hash = "#/menus/2026-12-07/5";
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(main()).not.toHaveAttribute("inert");
    unmount();
    mount("#/menus/2026-12-07", "fr");
    expect(
      await screen.findByRole("button", {
        name: "Aide, visite guidée\u00a0: les menus",
      }),
    ).toBeVisible();
  });
});
