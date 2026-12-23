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
let list;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
});

afterEach(async () => {
  await Dexie.delete(`pac-${mode}`);
});

function mount(hash) {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
}

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
// The aisles, not the other sections of the screen.
const headings = () =>
  within(screen.getByRole("region", { name: "Items" }))
    .queryAllByRole("heading", { level: 2 })
    .map((h) => h.textContent);
const place = (label, aisle, storeId = null) =>
  storage.shopping.items.add(list.id, {
    label,
    quantity: null,
    unit: null,
    aisle,
    storeId,
  });

describe("stores screen", () => {
  it("adds a store and changes its aisle order (CRS-20, CRS-21)", async () => {
    mount("#/household/stores");
    expect(await screen.findByText(/^No store yet/)).toBeVisible();
    type("Name of the new store", "Store A");
    click("Add the store");
    fireEvent.click(
      await screen.findByRole("button", { name: "Aisles of Store A" }),
    );
    expect(
      screen.getByRole("button", { name: "Move Fruit and vegetables up" }),
    ).toBeDisabled();
    click("Move Bakery up");
    await waitFor(async () =>
      expect((await storage.shopping.stores.all())[0].aisleOrder[0]).toBe(
        "bakery",
      ),
    );
  });

  it("renames, removes and restores a store", async () => {
    await storage.shopping.stores.create("Store A");
    mount("#/household/stores");
    fireEvent.click(
      await screen.findByRole("button", { name: "Rename Store A" }),
    );
    type("Name of the store", "Store Z");
    click("OK");
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete Store Z" }),
    );
    expect(await screen.findByText("Store “Store Z” deleted.")).toBeVisible();
    click("Undo the deletion");
    expect(
      await screen.findByRole("button", { name: "Delete Store Z" }),
    ).toBeVisible();
  });
});

describe("aisles of a list", () => {
  it("shows unsorted items first, then the order of the store (CRS-24)", async () => {
    const store = await storage.shopping.stores.create("Store A");
    await storage.shopping.stores.moveAisle(store.id, "bakery", -1);
    await place("Apples", "vegetables");
    await place("Bread", "bakery");
    await place("Batteries", null);
    mount(`#/shopping/${list.id}`);
    await screen.findByText("Apples");
    expect(headings()).toEqual(["Unsorted", "Fruit and vegetables", "Bakery"]);
    type("Store on show", store.id);
    expect(headings()).toEqual(["Unsorted", "Bakery", "Fruit and vegetables"]);
  });

  it("filters the items by store (CRS-23)", async () => {
    const a = await storage.shopping.stores.create("Store A");
    const b = await storage.shopping.stores.create("Store B");
    await place("Apples", null, a.id);
    await place("Bread", null, b.id);
    mount(`#/shopping/${list.id}`);
    fireEvent.click(await screen.findByRole("button", { name: "Edit Bread" }));
    expect(screen.getByLabelText("Store")).toHaveDisplayValue("Store B");
    click("Close");
    type("Store on show", a.id);
    expect(screen.getByText("Apples")).toBeVisible();
    expect(screen.queryByText("Bread")).toBeNull();
  });

  it("remembers the aisle chosen for an article (CRS-22)", async () => {
    await place("Milk", null);
    mount(`#/shopping/${list.id}`);
    fireEvent.click(await screen.findByRole("button", { name: "Edit Milk" }));
    type("Aisle", "chilled");
    click("OK");
    await screen.findByRole("list", { name: "Chilled" });
    fireEvent.click(screen.getByRole("link", { name: "Add an item" }));
    // The field comes after the title, once the list is read.
    await screen.findByLabelText("Write or dictate");
    type("Write or dictate", "milk");
    click("OK");
    // Kept before leaving: the list reads its items once, when it opens.
    await screen.findByRole("button", { name: "Undo" });
    fireEvent.click(await screen.findByRole("link", { name: /^See my list/ }));
    const chilled = await screen.findByRole("list", { name: "Chilled" });
    await waitFor(() =>
      expect(within(chilled).getAllByRole("listitem")).toHaveLength(2),
    );
  });
});
