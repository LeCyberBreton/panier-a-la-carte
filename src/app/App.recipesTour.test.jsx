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
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash = "#/recipes", language = "en") => {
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

describe("the tour of the recipes (VIS)", () => {
  it("is marked until it is seen, and offers nothing in the page (VIS-10, ALG-01)", async () => {
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Help, guided tour: the recipes, new",
      }),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(async () =>
      expect(await storage.tours.get("recipes")).toMatchObject({
        state: "seen",
        version: 4,
      }),
    );
    unmount();
    mount();
    await screen.findByRole("button", {
      name: "Help, guided tour: the recipes",
    });
  });

  it("points at each control in six steps and changes no data (VIS-04, VIS-06)", async () => {
    mount();
    // The first step points at the search, shown once the recipes are read.
    await screen.findByLabelText("Search the titles");
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    expect(main()).toHaveAttribute("inert");
    expect(screen.getByText("Step 1 of 6")).toBeVisible();
    active("recipes-search");
    const targets = ["recipes-list", null, "recipes-add", "recipes-backup"];
    for (const target of targets) {
      fireEvent.click(button("Next"));
      if (target) {
        active(target);
      } else {
        // The sheet is a made-up one, in the card, over the list.
        const sheet = screen.getByRole("region", {
          name: "Example of a recipe sheet",
        });
        expect(sheet).toHaveTextContent(
          "Steamed salmon, brown rice and carrots",
        );
        expect(sheet).toHaveTextContent("A serving brings: vegetables");
      }
    }
    fireEvent.click(button("Next"));
    expect(screen.getByText("Step 6 of 6")).toBeVisible();
    expect(screen.getByText("A help, not an opinion")).toBeVisible();
    fireEvent.click(button("Finish"));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(main()).not.toHaveAttribute("inert");
    expect(await storage.recipes.all()).toEqual([]);
  });

  it("ends by itself when the person opens a recipe", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    window.location.hash = "#/recipes/herb-omelette";
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(main()).not.toHaveAttribute("inert");
    expect(screen.queryByRole("button", { name: /Guided tour/ })).toBeNull();
  });

  it("is in French too", async () => {
    mount("#/recipes", "fr");
    expect(
      await screen.findByRole("button", {
        name: "Aide, visite guidée\u00a0: les recettes",
      }),
    ).toBeVisible();
  });
});

// The sources are a section of level 2: it opens on request (LIS-01).
const openSources = async () =>
  fireEvent.click(await screen.findByText("Sources of the data"));

describe("the sources in the about section (LIC-07)", () => {
  it("name the guidelines of the balance of the week", async () => {
    mount("#/household/about");
    await openSources();
    expect(
      await screen.findByText(
        /recommendations of Santé publique France for adults/,
      ),
    ).toBeVisible();
  });
});
