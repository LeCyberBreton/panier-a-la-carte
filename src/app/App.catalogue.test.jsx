import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
let north;
let south;

beforeEach(() => {
  window.location.hash = "#/shopping";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

// Two prices are never noted within the same millisecond.
const later = () => new Promise((resolve) => setTimeout(resolve, 5));

// Eggs bought twice in one store, then once in another.
async function prepare({ priced = true } = {}) {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const { stores, lists, items, prices } = storage.shopping;
  north = await stores.create("North shop");
  south = await stores.create("South shop");
  const list = await lists.create("Week");
  const item = await items.add(list.id, {
    label: "Eggs",
    quantity: null,
    unit: null,
  });
  if (!priced) {
    return;
  }
  const price = (storeId, cents, discountCents = 0) => ({
    cents,
    discountCents,
    quantity: 12,
    unit: "piece",
    storeId,
    brand: "Meadow",
    byWeight: false,
  });
  const first = await prices.add({
    item,
    productId: null,
    price: price(north.id, 220),
  });
  const { productId } = first;
  await later();
  await prices.add({ item, productId, price: price(north.id, 230, 50) });
  await later();
  await prices.add({ item, productId, price: price(south.id, 215) });
}

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );

const open = async () => {
  mount();
  fireEvent.click(
    await screen.findByRole("link", { name: "Products and prices" }),
  );
};
const product = () => screen.findByRole("link", { name: /Meadow · 12 pieces/ });
const showStore = async (store) =>
  fireEvent.change(await screen.findByLabelText("Store shown"), {
    target: { value: store },
  });
const lines = () => screen.getAllByRole("listitem");
// The article is also a heading of the products screen, at another level.
const history = () => screen.findByRole("heading", { level: 1, name: "Eggs" });

describe("products and prices", () => {
  it("opens from the shopping screen and shows the last price (REF-30)", async () => {
    await prepare();
    await open();
    const row = await product();
    expect(row).toHaveTextContent("€2.15");
    expect(row).toHaveTextContent("€0.179 each · South shop");
    expect(row).toHaveTextContent("First price here");
    expect(screen.getByRole("link", { name: "Shopping" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("filters the products by store (REF-32)", async () => {
    await prepare();
    await open();
    await showStore(north.id);
    const row = await screen.findByRole("link", { name: /€2\.30/ });
    expect(row).toHaveTextContent("Up 4.5%");
    expect(window.location.hash).toBe(`#/prices/${north.id}`);
  });

  it("shows the dated history of a product (REF-31)", async () => {
    await prepare();
    await open();
    fireEvent.click(await product());
    expect(await history()).toBeVisible();
    expect(lines()).toHaveLength(3);
    expect(lines()[1]).toHaveTextContent("Up 4.5%");
    expect(lines()[1]).toHaveTextContent("Discount €0.50");
    expect(lines()[2]).toHaveTextContent("New");
  });

  it("corrects a price from the history (REF-15)", async () => {
    await prepare();
    await open();
    fireEvent.click(await product());
    await history();
    fireEvent.click(
      screen.getAllByRole("button", { name: /^Correct the price/ })[0],
    );
    fireEvent.change(await screen.findByLabelText("Price shown (€)"), {
      target: { value: "2,40" },
    });
    fireEvent.change(screen.getByLabelText("Store (optional)"), {
      target: { value: north.id },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Save the correction" }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(lines()[0]).toHaveTextContent("North shop");
    expect(lines()[0]).toHaveTextContent("€0.200 each");
    expect(lines()[0]).toHaveTextContent("Up 4.3%");
  });

  it("names the field to correct, and deletes with undo (REF-15)", async () => {
    await prepare();
    await open();
    fireEvent.click(await product());
    await history();
    fireEvent.click(
      screen.getAllByRole("button", { name: /^Correct the price/ })[0],
    );
    fireEvent.change(await screen.findByLabelText("Price shown (€)"), {
      target: { value: "" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Save the correction" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Type the price");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(
      screen.getAllByRole("button", { name: /^Delete the price/ })[0],
    );
    await waitFor(() => expect(lines()).toHaveLength(2));
    fireEvent.click(screen.getByRole("button", { name: "Undo the deletion" }));
    await waitFor(() => expect(lines()).toHaveLength(3));
  });

  it("shows only the chosen store in the history (REF-32)", async () => {
    await prepare();
    await open();
    await showStore(south.id);
    fireEvent.click(await product());
    await history();
    expect(lines()).toHaveLength(1);
    expect(lines()[0]).toHaveTextContent("South shop");
    fireEvent.click(screen.getByRole("link", { name: "Back to products" }));
    expect(await screen.findByLabelText("Store shown")).toHaveValue(south.id);
  });

  it("says that no price is noted yet", async () => {
    await prepare({ priced: false });
    await open();
    expect(await screen.findByText(/No price yet/)).toBeVisible();
  });

  it("says when a product no longer exists", async () => {
    await prepare();
    window.location.hash = "#/prices/all/gone";
    mount();
    expect(
      await screen.findByText("This product no longer exists."),
    ).toBeVisible();
  });
});
