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

describe("the shopping list of a week (MEN-30, MEN-31, CRS-01 to CRS-13)", () => {
  it("adds up the meals, leaves the stock aside, and makes the list", async () => {
    const sam = await storage.people.create({ name: "Sam" });
    const week = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(week.id, 1, {
      recipeId: "herb-omelette",
      guests: [alex.id, sam.id],
    });
    await storage.weeks.setSlot(week.id, 3, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07/list");
    const toBuy = await screen.findByRole("region", { name: "To buy" });
    // 4 eggs for 2 servings, for 2 then 1 guests.
    expect(within(toBuy).getByText(/^egg/).textContent).toMatch(/6/);
    // What is rarer about an item is under a line (LIS-01): the meals first.
    expect(
      within(toBuy).getAllByText(/Mon lunch, Mon dinner/)[0],
    ).not.toBeVisible();
    for (const summary of toBuy.querySelectorAll("summary")) {
      fireEvent.click(summary);
    }
    expect(
      within(toBuy).getAllByText(/Mon lunch, Mon dinner/)[0],
    ).toBeVisible();
    const stock = screen.getByRole("region", { name: "Always in stock" });
    expect(within(stock).getByText(/^salt/)).toBeVisible();
    fireEvent.click(
      within(toBuy).getByRole("button", { name: "butter: always in stock" }),
    );
    expect(
      await screen.findByRole("button", {
        name: "Take butter out of the stock",
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Buy again: salt" }));
    fireEvent.click(screen.getByRole("button", { name: "Create the list" }));
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/shopping\//));
    const list = await storage.shopping.lists.ofWeek(week.id);
    expect(list.name).toBe("Shopping, week of December 7");
    const items = await storage.shopping.items.ofList(list.id);
    const labels = items.map((item) => item.label);
    expect(labels).toContain("salt");
    expect(labels).not.toContain("butter");
    expect(items.find((i) => i.label === "egg")).toMatchObject({
      quantity: 6,
      unit: "piece",
      ingredientId: "egg",
      fromWeek: true,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Edit egg" }));
    expect(screen.getByText(/^For: Mon/)).toBeVisible();
    window.location.hash = "#/menus/2026-12-07/list";
    expect(
      await screen.findByText("The list of this week is up to date."),
    ).toBeVisible();
  });

  it("is updated after the menus changed, keeping what was bought", async () => {
    const week = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07/list");
    fireEvent.click(
      await screen.findByRole("button", { name: "Create the list" }),
    );
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/shopping\//));
    const list = await storage.shopping.lists.ofWeek(week.id);
    const items = await storage.shopping.items.ofList(list.id);
    const egg = items.find((item) => item.label === "egg");
    await storage.shopping.items.setPurchase(egg.id, { status: "taken" });
    const chives = items.find((item) => item.label === "chives");
    await storage.shopping.items.update(chives.id, { quantity: 20 });
    await storage.weeks.setSlot(week.id, 3, { recipeId: "herb-omelette" });
    window.location.hash = "#/menus/2026-12-07";
    expect(
      await screen.findByRole("link", { name: "Update the shopping list" }),
    ).toBeVisible();
    window.location.hash = "#/menus/2026-12-07/list";
    const add = await screen.findByRole("region", { name: "To add" });
    expect(within(add).getByText(/^egg/)).toHaveTextContent(
      "on top of what is already taken",
    );
    const change = screen.getByRole("region", { name: "Quantities to change" });
    expect(
      within(change).getByRole("checkbox", {
        name: "Replace too, though changed by hand: chives",
      }),
    ).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Update the list" }));
    await waitFor(async () =>
      expect(await storage.shopping.items.ofList(list.id)).toHaveLength(
        items.length + 1,
      ),
    );
    const after = await storage.shopping.items.ofList(list.id);
    expect(after.find((item) => item.id === chives.id).quantity).toBe(20);
    expect(after.filter((item) => item.label === "egg")).toHaveLength(2);
  });
});

describe("the list of a week in two levels (LIS-01, LIS-03)", () => {
  it("puts the main action first, and the rarer things under a line", async () => {
    const week = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07/list");
    const create = await screen.findByRole("button", {
      name: "Create the list",
    });
    const toBuy = screen.getByRole("region", { name: "To buy" });
    expect(
      create.compareDocumentPosition(toBuy) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const summaries = within(toBuy).getAllByText(/^For \d+ meals?$/);
    expect(summaries.length).toBeGreaterThan(0);
    expect(
      within(toBuy).getByRole("button", { name: "egg: always in stock" }),
    ).not.toBeVisible();
    fireEvent.click(summaries[0]);
    expect(within(toBuy).getAllByText(/^For: Mon/)[0]).toBeVisible();
  });
});
