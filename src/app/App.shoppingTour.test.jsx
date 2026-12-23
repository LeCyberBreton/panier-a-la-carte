import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { SHOPPING_TOUR } from "../features/shopping/shoppingTour.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let list;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  window.location.hash = `#/shopping/${list.id}`;
});

afterEach(async () => {
  await Dexie.delete(`pac-${mode}`);
});

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));

describe("the shopping tour (VIS-01 to VIS-09)", () => {
  it("starts from Help, and walks through the list without changing data", async () => {
    mount();
    await click("Help, guided tour: the shopping list, new");
    expect(
      await screen.findByRole("heading", { name: "Add an item" }),
    ).toBeVisible();
    expect(document.querySelector("main")).toHaveAttribute("inert");
    for (const title of [
      "Choose a store",
      "Do the shopping",
      "Note the price",
      "Share the list",
    ]) {
      await click("Next");
      expect(await screen.findByText(title)).toBeVisible();
    }
    await click("Finish");
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
    expect(await storage.shopping.items.ofList(list.id)).toEqual([]);
    expect(await storage.tours.get("shopping")).toMatchObject({
      state: "seen",
    });
  });

  it("is no longer marked once seen, and can be launched again (VIS-03)", async () => {
    await storage.tours.remember("shopping", "seen", SHOPPING_TOUR.version);
    mount();
    await click("Help, guided tour: the shopping list");
    expect(
      await screen.findByRole("heading", { name: "Add an item" }),
    ).toBeVisible();
  });

  it("ends when the screen is left", async () => {
    mount();
    await click(/^Help, guided tour/);
    await screen.findByRole("heading", { name: "Add an item" });
    window.location.hash = "#/household";
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Add an item" })).toBeNull(),
    );
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
  });
});
