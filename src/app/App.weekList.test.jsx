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

import { today } from "../domain/menus/today.js";
import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// The days of the week tested are still to come (MEN-30).
vi.mock("../domain/menus/today.js", () => ({
  today: vi.fn(() => "2026-12-07"),
}));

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

afterEach(() => {
  today.mockReturnValue("2026-12-07");
  return Dexie.delete(`pac-${mode}`);
});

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
    mount("#/menus/2026-12-07");
    fireEvent.click(
      await screen.findByRole("button", { name: "Make the shopping list" }),
    );
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/shopping\//));
    const list = await storage.shopping.lists.ofWeek(week.id);
    expect(list.name).toBe("Shopping, week of December 7");
    const items = await storage.shopping.items.ofList(list.id);
    const labels = items.map((item) => item.label);
    expect(labels).toContain("butter");
    expect(labels).not.toContain("salt");
    expect(items.find((i) => i.label === "egg")).toMatchObject({
      quantity: 6,
      unit: "piece",
      ingredientId: "egg",
      fromWeek: true,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Edit egg" }));
    expect(screen.getByText("For: Mon lunch, Mon dinner")).toBeVisible();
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
      await screen.findByRole("button", { name: "Make the shopping list" }),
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

describe("what is always at home (CRS-03)", () => {
  const openList = async () => {
    const week = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07");
    fireEvent.click(
      await screen.findByRole("button", { name: "Make the shopping list" }),
    );
    await screen.findByRole("button", { name: "Edit butter" });
    return storage.shopping.lists.ofWeek(week.id);
  };
  const labels = async (list) =>
    (await storage.shopping.items.ofList(list.id)).map((item) => item.label);

  it("is named on the list, and added in one tap when it ran out", async () => {
    const list = await openList();
    fireEvent.click(screen.getByRole("button", { name: /^Already at home/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add salt" }));
    await waitFor(async () => expect(await labels(list)).toContain("salt"));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Add salt" })).toBeNull(),
    );
    // The menus did not change: there is nothing to update.
    window.location.hash = "#/menus/2026-12-07";
    expect(
      await screen.findByRole("link", { name: "See the shopping list" }),
    ).toHaveAttribute("href", `#/shopping/${list.id}`);
  });

  it("takes an item off the list, now and for the next ones", async () => {
    const list = await openList();
    fireEvent.click(screen.getByRole("button", { name: "Edit butter" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Always at home: butter" }),
    );
    expect(await screen.findByText("“butter” deleted.")).toBeVisible();
    expect(await labels(list)).not.toContain("butter");
    expect(await storage.settings.getPantry()).toContain("butter");
    fireEvent.click(screen.getByRole("button", { name: /^Already at home/ }));
    expect(screen.getByRole("button", { name: "Add butter" })).toBeVisible();
  });
});

describe("the main action of a week (SIM-12)", () => {
  const button = (name) => screen.findByRole("button", { name });

  it("is the list as soon as one dish is chosen", async () => {
    const week = await storage.weeks.forMonday("2026-12-07");
    const { unmount } = mount("#/menus/2026-12-07");
    expect(await button("Pick the missing meals")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Make the shopping list" }),
    ).toBeNull();
    unmount();
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    mount("#/menus/2026-12-07");
    expect(await button("Make the shopping list")).toBeVisible();
    expect(await button("Pick the missing meals")).toBeVisible();
  });

  it("leaves out the days past, then and once the list is made", async () => {
    const week = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    await storage.weeks.setSlot(week.id, 9, { recipeId: "herb-omelette" });
    today.mockReturnValue("2026-12-09");
    mount("#/menus/2026-12-07");
    fireEvent.click(await button("Make the shopping list"));
    fireEvent.click(await button("Edit egg"));
    expect(screen.getByText("For: Wed lunch")).toBeVisible();
    today.mockReturnValue("2026-12-11");
    window.location.hash = "#/menus/2026-12-07";
    expect(
      await screen.findByRole("link", { name: "See the shopping list" }),
    ).toBeVisible();
  });
});
