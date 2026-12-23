import { fireEvent, render, screen, within } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
import { localDay, seasonOf } from "../domain/recipes/seasons.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// The recipes of the project are left out, to look at the user's alone.
vi.mock("../data/catalogue/catalogue.js", async (importOriginal) => {
  const { catalogue } = await importOriginal();
  return { catalogue: { ...catalogue, recipes: [] } };
});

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

const mount = () => {
  window.location.hash = "#/recipes";
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const line = (ingredientId) => ({
  ingredientId,
  quantity: 100,
  unit: "g",
  optional: false,
});
const add = (title, main, changes = {}) =>
  storage.recipes.create(
    recipeFields({
      title,
      lines: [line(main)],
      mainIngredientId: main,
      ...changes,
    }),
  );
const choose = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const shown = () =>
  within(screen.getByRole("list", { name: "Saved recipes" }))
    .queryAllByRole("link")
    .map((link) => link.firstChild.textContent);

describe("the search of recipes (2.8)", () => {
  it("shows only what passes time, season and main food (acceptance)", async () => {
    await add("Carrot soup", "carrot", {
      prepMinutes: 20,
      seasons: ["winter"],
    });
    await add("Long carrot stew", "carrot", {
      prepMinutes: 40,
      seasons: ["winter"],
    });
    await add("Summer carrots", "carrot", {
      prepMinutes: 10,
      seasons: ["summer"],
    });
    await add("Leek soup", "leek", { prepMinutes: 15, seasons: ["winter"] });
    mount();
    await screen.findByText("4 recipes");
    choose("Preparation at most", "20");
    choose("Season", "winter");
    choose("Main food", "carrot");
    expect(screen.getByText("1 recipe")).toBeVisible();
    expect(shown()).toEqual(["Carrot soup"]);
    expect(screen.getByText("Filters (3)")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear the filters" }));
    expect(shown()).toHaveLength(4);
  });

  it("finds a title without accents, and says which filter to loosen", async () => {
    await add("Crème de carottes", "carrot", { meals: ["dinner"] });
    mount();
    await screen.findByText("1 recipe");
    fireEvent.change(screen.getByLabelText("Search the titles"), {
      target: { value: "CREME" },
    });
    expect(shown()).toEqual(["Crème de carottes"]);
    choose("Meal", "breakfast");
    expect(
      screen.getByText("No recipe matches. Try without the “Meal” filter."),
    ).toBeVisible();
  });

  it("offers the current season in one gesture (RCH-03)", async () => {
    await add("Soup", "carrot");
    mount();
    await screen.findByText("1 recipe");
    fireEvent.click(screen.getByRole("button", { name: "Current season" }));
    expect(screen.getByLabelText("Season")).toHaveValue(
      seasonOf(localDay(new Date())),
    );
  });

  it("hides suspended recipes but on demand, and brings them back (SUS-03)", async () => {
    const { id } = await add("Resting soup", "carrot");
    await add("Active soup", "leek");
    await storage.recipes.setState(id, "suspended");
    mount();
    await screen.findByText("1 recipe");
    expect(shown()).toEqual(["Active soup"]);
    fireEvent.click(screen.getByLabelText("Show only the suspended recipes"));
    expect(shown()).toEqual(["Resting soup"]);
  });

  it("leaves out the recipes that need missing equipment (S15)", async () => {
    await add("Gratin", "potato", { equipment: ["oven"] });
    await add("Salad", "carrot");
    mount();
    await screen.findByText("2 recipes");
    fireEvent.click(screen.getByLabelText("Oven"));
    expect(shown()).toEqual(["Salad"]);
  });
});

describe("the other actions of the recipes (I4)", () => {
  it("keeps the assistant and the backup in a fold after the search", async () => {
    await add("Soup", "carrot");
    mount();
    const more = await screen.findByRole(
      "heading",
      { name: "More actions", level: 2 },
      { timeout: 4000 },
    );
    const fold = more.closest("details");
    expect(fold).not.toHaveAttribute("open");
    expect(
      within(fold).getByRole("link", {
        name: "Ask an AI assistant for a recipe",
      }),
    ).toHaveAttribute("href", "#/recipes/assistant");
    expect(
      within(fold).getByRole("link", { name: "Save or restore the recipes" }),
    ).toHaveAttribute("href", "#/recipes/backup");
    // The search only shows once the recipes are read, after the fold.
    const search = await screen.findByLabelText("Search the titles");
    expect(
      search.compareDocumentPosition(fold) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
