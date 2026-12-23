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
let store;

const place = (label) =>
  storage.shopping.items.add(list.id, { label, quantity: null, unit: null });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  store = await storage.shopping.stores.create("Corner shop");
  await place("Eggs");
  await place("Pears");
  window.location.hash = `#/shopping/${list.id}/store/${store.id}`;
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash) => {
  if (hash !== undefined) {
    window.location.hash = hash;
  }
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const button = (name) => screen.getByRole("button", { name });
const find = (name) => screen.findByRole("button", { name });
const click = (name) => fireEvent.click(button(name));
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const closed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
const records = () => storage.shopping.prices.records();

const tick = async (name) => {
  fireEvent.click(await find(`Tick ${name}`));
  return find(`Price of ${name}`);
};
// Ticking opens nothing: the price is asked for by its button (REF-16).
const tickAndPrice = async (name) => {
  fireEvent.click(await tick(name));
  await screen.findByRole("dialog");
};

// A box of eggs already bought once, in the store of the trip.
async function known(cents, extra = {}) {
  const other = await storage.shopping.lists.create("Before");
  const item = await storage.shopping.items.add(other.id, {
    label: "Eggs",
    quantity: null,
    unit: null,
  });
  return storage.shopping.prices.add({
    item,
    productId: null,
    price: {
      cents,
      discountCents: 0,
      quantity: 12,
      unit: "piece",
      storeId: store.id,
      brand: "Meadow",
      byWeight: false,
      ...extra,
    },
  });
}

describe("noting a price", () => {
  it("asks for the price of a ticked item and shows it (CRS-37)", async () => {
    mount();
    await tickAndPrice("Eggs");
    type("Price shown (€)", "2,30");
    type("Quantity bought", "12");
    type("Brand (optional)", "Meadow");
    expect(screen.getByText("New product")).toBeVisible();
    click("Save this price");
    await closed();
    expect(await find("Price of Eggs: €2.30")).toBeVisible();
    const [product] = await storage.shopping.prices.products();
    expect(product).toMatchObject({ brand: "Meadow", quantity: 12 });
    expect((await records())[0]).toMatchObject({
      cents: 230,
      storeId: store.id,
    });
  });

  it("opens nothing after a tick, and offers the price of the last one only (REF-16)", async () => {
    mount();
    await tick("Eggs");
    expect(screen.queryByRole("dialog")).toBeNull();
    await tick("Pears");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Price of Eggs" })).toBeNull();
    expect(await records()).toHaveLength(0);
  });

  it("no longer offers a price once it is noted", async () => {
    mount();
    await tickAndPrice("Eggs");
    type("Price shown (€)", "2,30");
    click("Save this price");
    await closed();
    await find("Price of Eggs: €2.30");
    expect(screen.queryByRole("button", { name: "Price of Eggs" })).toBeNull();
    expect(button("Undo")).toBeVisible();
  });

  it("offers to add the price of a taken item left without one (CRS-38, P5)", async () => {
    mount();
    await tick("Eggs");
    fireEvent.click(await find("Add the price of Eggs"));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("puts the price first, and the brand under More details (ALG-05, ALG-06)", async () => {
    mount();
    await tickAndPrice("Eggs");
    const fields = screen
      .getAllByRole("textbox")
      .map((field) => field.labels[0].textContent);
    expect(fields[0]).toBe("Price shown (€)");
    expect(screen.getByLabelText("Price shown (€)")).toHaveAttribute(
      "autofocus",
    );
    expect(screen.getByLabelText("Price shown (€)")).toHaveAttribute(
      "inputmode",
      "decimal",
    );
    expect(
      screen.getByLabelText("Brand (optional)").closest("details"),
    ).not.toHaveAttribute("open");
  });

  it("ticks without asking when prices are not noted while shopping (ALG-04)", async () => {
    await storage.settings.setPriceEntry(false);
    mount();
    fireEvent.click(await find("Tick Eggs"));
    expect(await find("Untick Eggs")).toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Price of Eggs" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    fireEvent.click(await find("Add the price of Eggs"));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("turns the price entry off from the menu of the trip (ALG-03)", async () => {
    mount();
    fireEvent.click(await find("Shopping options"));
    fireEvent.click(screen.getByLabelText("Note prices while shopping"));
    await waitFor(async () =>
      expect(await storage.settings.getPriceEntry()).toBe(false),
    );
  });

  it("confirms the same price in one touch (REF-11)", async () => {
    await known(220);
    mount();
    await tickAndPrice("Eggs");
    // Offered first, it holds the focus: no keyboard opens (ALG-07).
    expect(button("Same price: €2.20")).toHaveAttribute("autofocus");
    expect(screen.getByLabelText("Price shown (€)")).not.toHaveAttribute(
      "autofocus",
    );
    click("Same price: €2.20");
    await closed();
    expect(await records()).toHaveLength(2);
    expect(await storage.shopping.prices.products()).toHaveLength(1);
    // Reopened, the noted price cannot be added again by mistake.
    fireEvent.click(await find("Price of Eggs: €2.20"));
    expect(screen.queryByRole("button", { name: /Same price/ })).toBeNull();
  });

  it("says how the price moved, and what it was (REF-21, REF-22)", async () => {
    await known(220);
    mount();
    await tickAndPrice("Eggs");
    type("Price shown (€)", "2,30");
    expect(screen.getByText("Up 4.5%")).toBeVisible();
    click("Before?");
    expect(screen.getByText(/€2.20 for 12 pieces/)).toBeVisible();
    click("Save this price");
    expect(await find("Price of Eggs: €2.30 · Up 4.5%")).toBeVisible();
  });

  it("names the field to correct", async () => {
    mount();
    await tickAndPrice("Eggs");
    click("Save this price");
    expect(screen.getByRole("alert")).toHaveTextContent("Type the price");
    expect(await records()).toHaveLength(0);
  });

  it("corrects then deletes a price, with undo (REF-15)", async () => {
    mount();
    await tickAndPrice("Eggs");
    type("Price shown (€)", "23");
    click("Save this price");
    fireEvent.click(await find("Price of Eggs: €23.00"));
    click("Correct the price of No brand · 1 piece");
    type("Price shown (€)", "2,30");
    click("Save the correction");
    fireEvent.click(await find("Price of Eggs: €2.30"));
    click("Delete the price of No brand · 1 piece");
    expect(await screen.findByText("Price deleted.")).toBeVisible();
    await waitFor(async () => expect(await records()).toHaveLength(0));
    click("Undo the deletion");
    await waitFor(async () => expect(await records()).toHaveLength(1));
  });

  it("keeps the price per kilo of loose goods (S41, REF-11)", async () => {
    await known(278, { quantity: 2043, unit: "g", byWeight: true });
    mount();
    await tickAndPrice("Eggs");
    expect(screen.queryByRole("button", { name: /Same price/ })).toBeNull();
    expect(screen.getByLabelText("Price per kilo (€)")).toHaveValue("1.36");
    type("Quantity bought", "1");
    click("Save this price");
    await closed();
    expect((await records()).at(-1)).toMatchObject({
      cents: 136,
      quantity: 1000,
      unit: "g",
    });
  });

  it("proposes the store when the trip has none (REF-17)", async () => {
    mount(`#/shopping/${list.id}/store`);
    await tickAndPrice("Eggs");
    type("Store (optional)", store.id);
    click("Close");
    await closed();
    await tickAndPrice("Pears");
    expect(screen.getByLabelText("Store (optional)")).toHaveValue(store.id);
    type("Price shown (€)", "1");
    click("Save this price");
    await closed();
    expect((await records())[0].storeId).toBe(store.id);
  });

  it("offers the known products as replacements", async () => {
    await known(220);
    mount();
    fireEvent.click(await find("Tick Pears"));
    fireEvent.click(await find("Finish"));
    fireEvent.click(await find("Replaced: Eggs"));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Meadow · 12 pieces" }),
    );
    expect(
      await screen.findByRole("heading", { name: "All done!" }),
    ).toBeVisible();
    const items = await storage.shopping.items.ofList(list.id);
    expect(items.map((item) => item.replacement)).toContain(
      "Meadow · 12 pieces",
    );
    // Nothing else opens: the price of the replacement waits for its button.
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(await find("Price of Eggs"));
    expect(await find("Same price: €2.20")).toBeVisible();
  });
});

describe("the threshold of price changes", () => {
  it("is chosen on the household screen (REF-20)", async () => {
    mount("#/household/settings");
    const select = await screen.findByLabelText("Signal a rise or a fall from");
    await waitFor(() => expect(select).toHaveValue("1"));
    fireEvent.change(select, { target: { value: "5" } });
    await waitFor(async () =>
      expect(await storage.settings.getPriceThreshold()).toBe(5),
    );
  });
});
