import { fireEvent, render, screen, within } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { localDate } from "../domain/menus/dates.js";
import { slotOf } from "../domain/menus/week.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let recipe;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  recipe = await storage.recipes.create(
    recipeFields({ title: "Leaf soup", meals: ["lunch", "dinner"] }),
  );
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
const quantities = () =>
  within(screen.getByRole("list", { name: "Ingredients" }))
    .getAllByRole("listitem")
    .map((item) => item.lastChild.textContent);

describe("the portions of a recipe (SIM-03)", () => {
  it("starts from its servings and changes every quantity", async () => {
    mount(`#/recipes/${recipe.id}`);
    expect(await screen.findByText("4 people")).toBeVisible();
    expect(quantities()[0]).toBe("300 g");
    fireEvent.click(screen.getByRole("button", { name: "One person less" }));
    fireEvent.click(screen.getByRole("button", { name: "One person less" }));
    expect(screen.getByText("2 people")).toBeVisible();
    expect(quantities()[0]).toBe("150 g");
  });

  it("goes no lower than one person", async () => {
    await storage.recipes.update(recipe.id, { ...recipe, servings: 1 });
    mount(`#/recipes/${recipe.id}`);
    expect(
      await screen.findByRole("button", { name: "One person less" }),
    ).toBeDisabled();
  });
});

describe("adding a recipe to the menu (SIM-12)", () => {
  it("leads to the meal chosen, the recipe found there", async () => {
    const { monday, index } = slotOf(localDate(), "dinner");
    const alex = await storage.people.create({ name: "Alex" });
    await storage.weeks.create(monday, [alex.id]);
    mount(`#/recipes/${recipe.id}`);
    fireEvent.click(
      await screen.findByRole("button", { name: "Add to the menu" }),
    );
    fireEvent.change(screen.getByLabelText("Which meal?"), {
      target: { value: "dinner" },
    });
    const link = screen.getByRole("link", { name: "Open this meal" });
    expect(link).toHaveAttribute(
      "href",
      `#/menus/${monday}/${index}/${recipe.id}`,
    );
    window.location.hash = link.getAttribute("href");
    expect(
      await screen.findByRole("searchbox", { name: "Search a recipe" }),
    ).toHaveValue("Leaf soup");
    expect(
      await screen.findByRole("button", { name: "Choose: Leaf soup" }),
    ).toBeVisible();
  });
});
