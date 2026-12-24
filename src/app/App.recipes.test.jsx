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

import { randomId } from "../data/records.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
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

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const go = (hash) => {
  window.location.hash = hash;
  fireEvent(window, new HashChangeEvent("hashchange"));
};
// A stored recipe made of catalogue ingredients.
const stored = (changes = {}) =>
  storage.recipes.create(
    recipeFields({
      lines: [
        { ingredientId: "carrot", quantity: 200, unit: "g", optional: false },
      ],
      mainIngredientId: "carrot",
      ...changes,
    }),
  );

async function addIngredient(search, name) {
  type("Add an ingredient", search);
  fireEvent.click(await screen.findByRole("button", { name: `Add ${name}` }));
}

describe("the recipes (2.7)", () => {
  it("has its own entry in the navigation bar", async () => {
    mount("#/recipes");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Recipes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await screen.findByText(/^No recipe yet\./)).toBeVisible();
  });

  it("types a recipe and shows its sheet (REC-01)", async () => {
    mount("#/recipes/new");
    await screen.findByLabelText("Title");
    type("Title", "Carrot soup");
    type("Preparation (min, cooking aside)", "15");
    fireEvent.click(screen.getByLabelText("Lunch"));
    await addIngredient("carrot", "carrot");
    type("Quantity of carrot in grams", "300");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByRole("heading", { name: "Carrot soup" }),
    ).toBeVisible();
    const lines = screen.getByRole("list", { name: "Ingredients" });
    expect(await within(lines).findByText("carrot")).toBeVisible();
    expect(within(lines).getByText("300 g")).toBeVisible();
    expect(screen.getByText("All year")).toBeVisible();
    const [recipe] = await storage.recipes.all();
    expect(recipe).toMatchObject({
      title: "Carrot soup",
      mainIngredientId: "carrot",
    });
  });

  it("says what to correct before saving", async () => {
    mount("#/recipes/new");
    await screen.findByLabelText("Title");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Give the recipe a title.",
    );
    expect(await storage.recipes.all()).toEqual([]);
  });

  it("asks for the dry weight of rice in a recipe", async () => {
    mount("#/recipes/new");
    await screen.findByLabelText("Title");
    await addIngredient("rice", "white rice");
    expect(
      screen.getByLabelText("Quantity of white rice in grams"),
    ).toHaveAccessibleDescription("Dry weight, before cooking");
  });

  it("keeps what was typed when the screen is left (REC-02)", async () => {
    mount("#/recipes/new");
    await screen.findByLabelText("Title");
    type("Title", "Half typed");
    await waitFor(async () =>
      expect(await storage.recipes.getDraft("new")).not.toBeNull(),
    );
    go("#/recipes");
    await screen.findByText(/^No recipe yet\./);
    go("#/recipes/new");
    expect(await screen.findByLabelText("Title")).toHaveValue("Half typed");
    expect(screen.getByText(/did not save was kept/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Give up" }));
    await screen.findByText(/^No recipe yet\./);
    expect(await storage.recipes.getDraft("new")).toBeNull();
  });

  it("changes a stored recipe", async () => {
    const { id } = await stored();
    mount(`#/recipes/${id}/edit`);
    expect(await screen.findByLabelText("Title")).toHaveValue("Leaf soup");
    type("Title", "Carrot stew");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByRole("heading", { name: "Carrot stew" });
    expect((await storage.recipes.get(id)).title).toBe("Carrot stew");
  });

  it("duplicates, suspends and reactivates a recipe (REC-03, SUS-01)", async () => {
    const { id } = await stored();
    mount(`#/recipes/${id}`);
    fireEvent.click(await screen.findByRole("button", { name: /^Duplicate/ }));
    expect(
      await screen.findByRole("link", {
        name: "Copy made: “Leaf soup (copy)”.",
      }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Suspend" }));
    expect(
      await screen.findByRole("button", { name: "Reactivate" }),
    ).toBeVisible();
    expect((await storage.recipes.get(id)).state).toBe("suspended");
    expect(await storage.recipes.all()).toHaveLength(2);
  });

  it("deletes a recipe and puts it back (UX-02)", async () => {
    await stored();
    mount("#/recipes");
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete “Leaf soup”" }),
    );
    expect(
      await screen.findByText("Recipe “Leaf soup” deleted."),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(async () =>
      expect(await storage.recipes.all()).toHaveLength(1),
    );
    expect(
      await screen.findByRole("link", { name: /Leaf soup/ }),
    ).toBeVisible();
  });
});
