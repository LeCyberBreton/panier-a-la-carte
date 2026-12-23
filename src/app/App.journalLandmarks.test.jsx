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
import { entryName } from "../domain/ingredients/resolve.js";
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
const leek = catalogue.ingredients.find(({ id }) => id === "leek");
const food = entryName(leek, "en");

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
  window.location.hash = "#/journal";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

// An entry for a symptom noted, with a dinner of leeks eaten before it.
const addEntry = (day, gas = 4, extra = {}) =>
  storage.journal.add({
    personId: alex.id,
    at: `2026-12-0${day}T21:00`,
    pain: null,
    bloating: null,
    gas,
    custom: {},
    bristol: null,
    note: "",
    meals: [
      {
        date: `2026-12-0${day}`,
        meal: "dinner",
        state: "eaten",
        name: `Dish ${day}`,
        ingredientIds: ["leek", "salt"],
        eaten: "",
      },
    ],
    ...extra,
  });
const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const button = (name) => screen.getByRole("button", { name });
const promptText = new RegExp(`${food} is in 3 meals before a symptom`);

describe("the landmarks of the journal (2.11)", () => {
  it("say nothing at two meals, and put a quiet line at three (JRN-34)", async () => {
    await addEntry(1);
    await addEntry(2);
    const { unmount } = mount();
    await screen.findByText("What comes up often");
    expect(screen.queryByText(promptText)).toBeNull();
    unmount();
    await addEntry(3);
    mount();
    expect(await screen.findByText(promptText)).toBeVisible();
    expect(screen.getByText(/A landmark is not a diagnosis/)).toBeVisible();
  });

  it("show the counts, the meals and the rule (JRN-32, JRN-33)", async () => {
    await addEntry(1, 2);
    await addEntry(2, 6);
    await addEntry(3, 0, { gas: 0 });
    window.location.hash = "#/journal/landmarks";
    mount();
    expect(
      await screen.findByText(/in 2 meals before a symptom/),
    ).toBeVisible();
    expect(screen.getByText(/mean intensity 4\/10/)).toBeVisible();
    expect(screen.getByText(/1 meal without symptom/)).toBeVisible();
    expect(screen.getByText(/These rules are fixed/)).toBeVisible();
    // The pantry is left out.
    expect(screen.queryByText("Salt")).toBeNull();
  });

  it("classes a food only when the user does (JRN-35, J9)", async () => {
    await Promise.all([1, 2, 3].map((day) => addEntry(day)));
    mount();
    await screen.findByText(promptText);
    expect((await storage.people.get(alex.id)).triggers).toEqual([]);
    fireEvent.click(button("Classify"));
    const sheet = await screen.findByRole("dialog");
    expect(
      within(sheet).getByText(/Talk to a health professional/),
    ).toBeVisible();
    fireEvent.click(within(sheet).getByRole("button", { name: "To avoid" }));
    await waitFor(async () =>
      expect((await storage.people.get(alex.id)).triggers).toEqual(["leek"]),
    );
    await waitFor(() => expect(screen.queryByText(promptText)).toBeNull());
  });

  it("ignores a line, which comes back after three more meals (J11)", async () => {
    await Promise.all([1, 2, 3].map((day) => addEntry(day)));
    mount();
    await screen.findByText(promptText);
    fireEvent.click(button("Ignore"));
    await waitFor(() => expect(screen.queryByText(promptText)).toBeNull());
    expect((await storage.people.get(alex.id)).dismissed).toEqual({ leek: 3 });
  });

  it("show nothing when turned off in the household (J10, JRN-37)", async () => {
    await Promise.all([1, 2, 3].map((day) => addEntry(day)));
    await storage.settings.setLandmarks(false);
    mount();
    await screen.findByRole("button", { name: "Note how I feel" });
    expect(screen.queryByText(promptText)).toBeNull();
    expect(
      screen.queryByRole("link", { name: "What comes up often" }),
    ).toBeNull();
    expect(await storage.journal.all()).toHaveLength(3);
  });
});
