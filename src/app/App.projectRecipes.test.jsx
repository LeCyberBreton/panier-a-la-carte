import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { catalogue } from "../data/catalogue/catalogue.js";
import { PAGE_SIZE } from "../ui/usePaged.js";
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

const mount = (hash, language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const markers = () => screen.findByRole("list", { name: "Markers" });

describe("the recipes of the project (2.7)", () => {
  it("come with the app, in both languages, twenty at a time", async () => {
    expect(catalogue.recipes.length).toBeGreaterThan(PAGE_SIZE);
    mount("#/recipes", "fr");
    await screen.findByRole("link", { name: /Œufs cocotte/ });
    expect(screen.getAllByText(/Recette du projet/)).toHaveLength(PAGE_SIZE);
    const more = () =>
      screen.queryByRole("button", { name: /Afficher la suite/ });
    while (more()) {
      fireEvent.click(more());
    }
    expect(screen.getAllByText(/Recette du projet/)).toHaveLength(
      catalogue.recipes.length,
    );
    expect(
      screen.getByRole("link", {
        name: /Soupe au vert de poireau et pommes de terre/,
      }),
    ).toBeVisible();
  });

  it("at least a third are vegetarian", () => {
    const meat = new Set([
      "chicken-breast",
      "minced-beef",
      "pork-loin",
      "salmon-fillet",
    ]);
    const vegetarian = catalogue.recipes.filter((recipe) =>
      recipe.lines.every((line) => !meat.has(line.ingredientId)),
    );
    expect(vegetarian.length * 3).toBeGreaterThanOrEqual(
      catalogue.recipes.length,
    );
  });

  it("at least 70 % are designed low in fructans", () => {
    const low = catalogue.recipes.filter((recipe) =>
      recipe.lowIn.includes("fructans"),
    );
    expect(low.length * 10).toBeGreaterThanOrEqual(
      catalogue.recipes.length * 7,
    );
  });

  it("are read only, with their markers", async () => {
    mount("#/recipes/potato-gratin");
    expect(
      await screen.findByRole("heading", { name: "Cheesy potato gratin" }),
    ).toBeVisible();
    expect(screen.getByText(/Project recipe, read only/)).toBeVisible();
    expect(screen.queryByRole("link", { name: /^Edit/ })).toBeNull();
    const list = await markers();
    expect(within(list).getByText("Vegetarian")).toBeVisible();
    expect(within(list).getByText("No pork")).toBeVisible();
    expect(within(list).getByText("No alcohol")).toBeVisible();
    expect(screen.getByText("Contains: Milk")).toBeVisible();
    expect(within(list).getByText("FODMAP ↓")).toBeVisible();
    expect(screen.getByText(/not checked for your household/)).toBeVisible();
  });

  it("show the allergens first, then the ingredients, then the rest", async () => {
    mount("#/recipes/potato-gratin");
    const allergens = await screen.findByText("Contains: Milk");
    const order = [
      screen.getByRole("heading", { name: "Cheesy potato gratin" }),
      allergens,
      screen.getByRole("list", { name: "Ingredients" }),
      screen.getByRole("heading", { name: "Steps" }),
      await markers(),
      screen.getByText(/Project recipe, read only/),
    ];
    order
      .slice(1)
      .forEach((element, place) =>
        expect(
          order[place].compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy(),
      );
  });

  it("name the FODMAP groups they are low in, when not all", async () => {
    mount("#/recipes/fresh-tomato-pasta");
    await screen.findByRole("heading", {
      name: "Rice and corn pasta with fresh tomato sauce",
    });
    const list = await markers();
    expect(within(list).getByText("Fructans ↓")).toBeVisible();
    expect(within(list).getByText("Mannitol ↓")).toBeVisible();
    expect(within(list).queryByText("Fructose ↓")).toBeNull();
    expect(within(list).queryByText("FODMAP ↓")).toBeNull();
  });

  it("say when they hold pork", async () => {
    mount("#/recipes/roast-pork-vegetables");
    await screen.findByRole("heading", {
      name: "Roast pork with carrots and potatoes",
    });
    const list = await markers();
    expect(within(list).getByText("Contains pork")).toBeVisible();
    expect(within(list).queryByText("Vegetarian")).toBeNull();
  });

  it("are suspended in the settings, and duplicated into the user's own", async () => {
    mount("#/recipes/herb-omelette");
    fireEvent.click(await screen.findByRole("button", { name: "Suspend" }));
    expect(
      await screen.findByRole("button", { name: "Reactivate" }),
    ).toBeVisible();
    expect(await storage.settings.getSuspendedProjectRecipes()).toEqual([
      "herb-omelette",
    ]);
    fireEvent.click(screen.getByRole("button", { name: /^Duplicate/ }));
    await screen.findByRole("link", {
      name: "Copy made: “Herb omelette (copy)”.",
    });
    const [copy] = await storage.recipes.all();
    expect(copy).toMatchObject({
      title: "Herb omelette (copy)",
      source: "project",
      state: "active",
      language: "en",
    });
    await waitFor(() => expect(copy.lines.length).toBeGreaterThan(0));
  });
});
