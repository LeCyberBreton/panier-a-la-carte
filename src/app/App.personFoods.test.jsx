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

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let person;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  await storage.tours.remember("backup", "declined", 1);
  person = await storage.people.create({ name: "Alex" });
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
const saved = async () => storage.people.get(person.id);
const pick = async (label, query, name) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value: query } });
  fireEvent.click(await screen.findByRole("button", { name: `Add ${name}` }));
};

describe("the foods a person avoids (FOY-12, FOY-15)", () => {
  it("keeps triggers chosen in the catalogue, and removes one", async () => {
    mount(`#/household/${person.id}`);
    await screen.findByRole("heading", { name: "Needs of Alex" });
    await pick("Add a trigger", "garlic", "garlic");
    await waitFor(async () =>
      expect((await saved()).triggers).toEqual(["garlic"]),
    );
    const list = screen.getByRole("list", { name: "Precise triggers" });
    expect(await within(list).findByText(/garlic/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Remove garlic" }));
    await waitFor(async () => expect((await saved()).triggers).toEqual([]));
  });

  it("keeps a disliked food, to avoid then never", async () => {
    mount(`#/household/${person.id}`);
    await screen.findByRole("heading", { name: "Needs of Alex" });
    await pick("Add a disliked food", "spinach", "spinach");
    await waitFor(async () =>
      expect((await saved()).dislikes).toEqual([
        { ingredientId: "spinach", level: "avoid" },
      ]),
    );
    fireEvent.change(await screen.findByLabelText("spinach"), {
      target: { value: "never" },
    });
    await waitFor(async () =>
      expect((await saved()).dislikes[0].level).toBe("never"),
    );
  });
});

describe("the budget of the household (FOY-16)", () => {
  it("is a preference from 1 to 3, or none", async () => {
    mount("#/household/settings");
    const budget = await screen.findByLabelText("Household budget");
    fireEvent.change(budget, { target: { value: "2" } });
    await waitFor(async () =>
      expect(await storage.settings.getHouseholdBudget()).toBe(2),
    );
    fireEvent.change(budget, { target: { value: "none" } });
    await waitFor(async () =>
      expect(await storage.settings.getHouseholdBudget()).toBeNull(),
    );
  });
});
