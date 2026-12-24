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
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// A Monday: the whole week is still to come.
vi.mock("../domain/menus/today.js", () => ({
  today: vi.fn(() => "2026-12-07"),
}));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

const MONDAY = "2026-12-07";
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
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const seeMenus = async () => {
  const button = await screen.findByRole("button", { name: "See my menus" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  return screen.findByRole("heading", { level: 1, name: "Menus ready!" });
};
const people = () => storage.people.all();
const week = () => storage.weeks.forMonday(MONDAY);

describe("the first day (A14)", () => {
  it("goes from the home page to a list ready, with nothing to write", async () => {
    mount("#/home");
    fireEvent.click(
      await screen.findByRole("link", { name: "Choose my menus" }),
    );
    expect(
      await screen.findByRole("heading", { name: "How many are you?" }),
    ).toBeVisible();
    await click("One person more");
    await click("One person more");
    await click("One person fewer");
    await seeMenus();
    expect(screen.getByText("For 3 people, lunch and dinner")).toBeVisible();

    const members = await people();
    expect(members.map(({ name }) => name)).toEqual([
      "Person 1",
      "Person 2",
      "Person 3",
    ]);
    const { slots } = await week();
    const [breakfast, lunch, snack, dinner] = slots;
    expect(lunch.guests).toEqual(members.map(({ id }) => id));
    expect(lunch.recipeId).toBeTruthy();
    expect(dinner.recipeId).toBeTruthy();
    expect(breakfast.recipeId).toBeNull();
    expect(snack.recipeId).toBeNull();

    await click("Make the shopping list");
    expect(
      await screen.findByRole("heading", { level: 1, name: "List ready!" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Start shopping" })).toBeVisible();
  });

  it("asks which meals, and keeps one at least", async () => {
    mount(`#/menus/${MONDAY}`);
    const meals = within(
      await screen.findByRole("group", { name: "Which meals?" }),
    );
    fireEvent.click(meals.getByLabelText("Lunch"));
    expect(meals.getByLabelText("Dinner")).toBeDisabled();
    fireEvent.click(meals.getByLabelText("Morning"));
    expect(meals.getByLabelText("Dinner")).toBeEnabled();
    await seeMenus();
    expect(await storage.settings.getPlannedMeals()).toEqual([
      "breakfast",
      "dinner",
    ]);
  });

  it("keeps an allergy out of every menu, for everyone (FOY-13)", async () => {
    mount(`#/menus/${MONDAY}`);
    await click("An allergy?");
    const sheet = within(await screen.findByRole("dialog"));
    expect(sheet.getByText(/always read the labels/i)).toBeVisible();
    fireEvent.click(sheet.getByLabelText("Eggs"));
    fireEvent.click(sheet.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.getByRole("button", { name: /An allergy/ }),
    ).toHaveTextContent("Eggs");
    await seeMenus();
    for (const person of await people()) {
      expect(person.allergens).toEqual(["eggs"]);
    }
    const { slots } = await week();
    expect(slots.map(({ recipeId }) => recipeId)).not.toContain(
      "herb-omelette",
    );
  });

  it("takes up a week prepared for nobody", async () => {
    await storage.weeks.create(MONDAY, []);
    mount(`#/menus/${MONDAY}`);
    await seeMenus();
    const ids = (await people()).map(({ id }) => id);
    expect(ids).toHaveLength(2);
    for (const { guests } of (await week()).slots) {
      expect(guests).toEqual(ids);
    }
  });

  it("asks nothing once someone is in the household", async () => {
    await storage.people.create({ name: "Alex" });
    mount(`#/menus/${MONDAY}`);
    expect(
      await screen.findByRole("button", { name: "Prepare this week" }),
    ).toBeVisible();
    expect(screen.queryByText("How many are you?")).toBeNull();
  });

  it("says so when it could not be saved, and leaves nobody behind", async () => {
    vi.spyOn(storage.weeks, "create").mockRejectedValueOnce(new Error("full"));
    mount(`#/menus/${MONDAY}`);
    const button = await screen.findByRole("button", { name: "See my menus" });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not be saved",
    );
    expect(await people()).toEqual([]);
    await click("One person more");
    await seeMenus();
    expect(await people()).toHaveLength(3);
  });
});
