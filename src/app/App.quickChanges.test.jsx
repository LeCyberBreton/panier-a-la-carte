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

// The days of the week tested are still to come (MEN-30).
vi.mock("../domain/menus/today.js", () => ({ today: () => "2026-12-07" }));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
  await storage.weeks.create("2026-12-07", [alex.id]);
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
const week = () => storage.weeks.forMonday("2026-12-07");
const choose = (group, label, value) =>
  fireEvent.change(within(group).getByLabelText(label), { target: { value } });
const settled = (check) => waitFor(async () => check(await week()));

// Each test makes its changes in a row, without waiting for the screen to
// show the first one.
describe("changes made one right after the other", () => {
  it("are all kept in the times of a day, then copied (MEN-01, MEN-03)", async () => {
    mount("#/menus/times");
    const tuesday = await screen.findByRole("group", { name: "Tuesday" });
    const copy = screen.getByRole("group", { name: "Copy the times of a day" });
    choose(copy, "Day to copy", "tuesday");
    fireEvent.click(within(copy).getByRole("checkbox", { name: "Friday" }));
    choose(tuesday, "Preparation", "45");
    choose(tuesday, "Cooking", "none");
    fireEvent.click(within(copy).getByRole("button", { name: "Copy" }));
    await waitFor(async () => {
      const limits = await storage.settings.getDayLimits();
      expect(limits.tuesday).toEqual({ prep: 45, cook: null });
      expect(limits.friday).toEqual({ prep: 45, cook: null });
    });
  });

  it.each([
    ["a meal", "#/menus/2026-12-07/5", (w) => w.slots[5].limits],
    [
      "a date",
      "#/menus/2026-12-07/2026-12-08",
      (w) => w.days["2026-12-08"].limits,
    ],
  ])("are all kept in the times of %s (MEN-05)", async (_, hash, limitsOf) => {
    mount(hash);
    const force = await screen.findByRole("checkbox", {
      name: "Force other times",
    });
    fireEvent.click(force);
    const group = force.closest("fieldset");
    await within(group).findByLabelText("Preparation");
    choose(group, "Preparation", "45");
    choose(group, "Cooking", "15");
    await settled((w) => expect(limitsOf(w)).toEqual({ prep: 45, cook: 15 }));
  });

  it("are all kept in the needs of a person (FOY-10 to FOY-15)", async () => {
    mount(`#/household/${alex.id}`);
    const tick = (name) =>
      fireEvent.click(screen.getByRole("checkbox", { name }));
    const add = async (label, names) => {
      const field = screen.getByLabelText(label);
      for (const name of names) {
        fireEvent.change(field, { target: { value: name } });
        fireEvent.click(
          await screen.findByRole("button", { name: `Add ${name}` }),
        );
      }
    };
    await screen.findByRole("checkbox", { name: "Peanuts" });
    tick("Peanuts");
    tick("Milk");
    tick("Vegetarian");
    tick("No pork");
    choose(document.body, "Lactose", "limit");
    choose(document.body, "Fructans", "moderate");
    await waitFor(async () => {
      const saved = await storage.people.get(alex.id);
      expect(saved.allergens).toEqual(["peanuts", "milk"]);
      expect(saved.diets).toEqual(["vegetarian", "noPork"]);
      expect(saved.fodmap).toMatchObject({
        lactose: "limit",
        fructans: "moderate",
      });
    });
    await add("Add a trigger", ["garlic", "onion"]);
    await add("Add a disliked food", ["spinach", "leek"]);
    await waitFor(async () => {
      const saved = await storage.people.get(alex.id);
      expect(saved.triggers).toEqual(["garlic", "onion"]);
      expect(saved.dislikes.map((item) => item.ingredientId)).toEqual([
        "spinach",
        "leek",
      ]);
    });
  });

  it("are all kept in the guests of a meal (MEN-10)", async () => {
    await storage.people.create({ name: "Sam" });
    await storage.people.create({ name: "Lou" });
    // In the order of the household, which is not the one they were made in
    // when it happened in the same millisecond.
    const everyone = (await storage.people.all()).map(({ id }) => id);
    mount("#/menus/2026-12-07/5");
    fireEvent.click(await screen.findByRole("checkbox", { name: "Sam" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lou" }));
    await settled((w) => expect(w.slots[5].guests).toEqual(everyone));
  });

  it("are all kept in the foods always in stock (CRS-03)", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 1, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07");
    fireEvent.click(
      await screen.findByRole("button", { name: "Make the shopping list" }),
    );
    for (const name of ["butter", "egg"]) {
      fireEvent.click(
        await screen.findByRole("button", { name: `Edit ${name}` }),
      );
      fireEvent.click(
        screen.getByRole("button", { name: `Always at home: ${name}` }),
      );
    }
    await waitFor(async () =>
      expect(await storage.settings.getPantry()).toEqual(
        expect.arrayContaining(["salt", "butter", "egg"]),
      ),
    );
  });

  it("count in the meals picked: the leftovers wanted (MEN-24)", async () => {
    mount("#/menus/2026-12-07");
    const fill = await screen.findByRole("button", {
      name: "Pick the missing meals",
    });
    await waitFor(() => expect(fill).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.change(
      screen.getByLabelText("Meals of leftovers proposed a week"),
      { target: { value: "2" } },
    );
    fireEvent.click(fill);
    await settled((w) =>
      expect(w.slots.filter((slot) => slot.leftovers)).toHaveLength(2),
    );
  });
});
