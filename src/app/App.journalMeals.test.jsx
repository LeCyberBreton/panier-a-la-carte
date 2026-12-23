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
let alex;
let week;
const recipe = catalogue.recipes[0];

// A week far from today, so that only the date typed has meals: Wednesday
// 5 March 2025, lunch free, dinner a recipe of the project.
beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
  week = await storage.weeks.create("2025-03-03", [alex.id]);
  await storage.weeks.setSlot(week.id, 9, { freeText: "Leftover pizza" });
  await storage.weeks.setSlot(week.id, 11, {
    recipeId: recipe.id,
    state: "locked",
  });
  window.location.hash = "#/journal/new";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const meal = (name) => screen.queryByRole("group", { name });
const choose = (group, label) =>
  fireEvent.click(within(group).getByLabelText(label));
const openAt = async () => {
  mount();
  await screen.findByLabelText("Person");
  type("Date", "2025-03-05");
  type("Time", "21:00");
};

describe("the meals linked to an entry (JRN-04, JRN-05, J6)", () => {
  it("are proposed as eaten, and kept as confirmed, skipped or changed", async () => {
    await openAt();
    const lunch = await screen.findByRole("group", { name: /Leftover pizza/ });
    const dinner = screen.getByRole("group", {
      name: new RegExp(recipe.title.en),
    });
    expect(within(lunch).getByLabelText("Eaten")).toBeChecked();
    choose(lunch, "Skipped");
    choose(dinner, "Changed");
    fireEvent.change(screen.getByLabelText("What you ate instead"), {
      target: { value: "  Soup " },
    });
    fireEvent.click(
      within(screen.getByRole("group", { name: "Gas" })).getByLabelText("3"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("1 linked meal")).toBeVisible();
    const [kept] = await storage.journal.all();
    expect(kept.meals).toMatchObject([
      { meal: "lunch", state: "skipped", name: "Leftover pizza", eaten: "" },
      { meal: "dinner", state: "changed", eaten: "Soup" },
    ]);
    expect(kept.meals[1].ingredientIds.length).toBeGreaterThan(0);
  });

  it("stay in the entry when the meal is removed from the menu", async () => {
    await openAt();
    await screen.findByRole("group", { name: /Leftover pizza/ });
    fireEvent.click(
      within(screen.getByRole("group", { name: "Gas" })).getByLabelText("1"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Entry saved.");
    await storage.weeks.setSlot(week.id, 9, { freeText: "", state: "noMeal" });
    await storage.weeks.setSlot(week.id, 11, {
      recipeId: null,
      state: "toFill",
    });
    const [kept] = await storage.journal.all();
    window.location.hash = `#/journal/${kept.id}`;
    await screen.findByRole("group", { name: /Leftover pizza/ });
    expect((await storage.journal.get(kept.id)).meals).toHaveLength(2);
  });

  it("only offer the meals of a guest, again when the moment changes", async () => {
    const sam = await storage.people.create({ name: "Sam" });
    await openAt();
    // With two people, none is chosen yet.
    type("Person", alex.id);
    await screen.findByRole("group", { name: /Leftover pizza/ });
    type("Person", sam.id);
    await waitFor(() => expect(meal(/Leftover pizza/)).toBeNull());
    type("Person", alex.id);
    expect(meal(/Leftover pizza/)).not.toBeNull();
    // A moment before the lunch leaves only what is before it.
    type("Time", "11:00");
    await waitFor(() => expect(meal(/Leftover pizza/)).toBeNull());
  });
});
