import { render, screen, waitFor } from "@testing-library/react";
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
let alex;
let list;

// Alex watches eggs; Sam does not. An omelette is planned for both.
beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
  const sam = await storage.people.create({ name: "Sam" });
  await storage.people.classify(alex.id, "egg", "watch");
  const week = await storage.weeks.create("2026-12-07", [alex.id, sam.id]);
  await storage.weeks.setSlot(week.id, 3, {
    recipeId: "herb-omelette",
    state: "proposed",
  });
  list = await storage.shopping.lists.create("Week");
  await storage.shopping.items.add(list.id, {
    label: "Eggs",
    quantity: 4,
    unit: "piece",
    ingredientId: "egg",
  });
  await storage.shopping.items.add(list.id, {
    label: "Butter",
    quantity: 10,
    unit: "g",
    ingredientId: "butter",
  });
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

describe("the foods to watch, on the menu and the list (JRN-36, J9)", () => {
  it("flag a meal that holds one, with who watches it, and exclude nothing", async () => {
    mount("#/menus/2026-12-07");
    expect(await screen.findByText(/to watch: .*\(Alex\)/)).toBeVisible();
    expect(screen.queryByText(/\(Sam\)/)).toBeNull();
    // The meal stays where it was.
    const week = await storage.weeks.forMonday("2026-12-07");
    expect(week.slots[3].recipeId).toBe("herb-omelette");
  });

  it("flag an item of the list, and only that one", async () => {
    mount(`#/shopping/${list.id}`);
    expect(await screen.findByText("to watch (Alex)")).toBeVisible();
    expect(screen.getAllByText(/to watch/)).toHaveLength(1);
  });

  it("show nothing once the landmarks are turned off (J10)", async () => {
    await storage.settings.setLandmarks(false);
    mount("#/menus/2026-12-07");
    await screen.findByText(/Omelette/i);
    expect(screen.queryByText(/to watch/)).toBeNull();
  });

  it("go when the food is no longer classed", async () => {
    await storage.people.classify(alex.id, "egg", null);
    mount("#/menus/2026-12-07");
    await screen.findByText(/Omelette/i);
    await waitFor(() => expect(screen.queryByText(/to watch/)).toBeNull());
  });
});
