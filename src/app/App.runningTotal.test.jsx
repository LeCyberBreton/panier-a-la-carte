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
let list;
let store;

const place = (label) =>
  storage.shopping.items.add(list.id, { label, quantity: null, unit: null });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  store = await storage.shopping.stores.create("Corner shop");
  for (const label of ["Eggs", "Pears", "Milk"]) {
    await place(label);
  }
  window.location.hash = `#/shopping/${list.id}/store/${store.id}`;
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const closed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
const tick = async (name) => {
  fireEvent.click(await screen.findByRole("button", { name: `Tick ${name}` }));
  await screen.findByRole("dialog");
};

// Milk bought before in the same store: its price is known.
async function knownMilk() {
  const before = await storage.shopping.lists.create("Before");
  const item = await storage.shopping.items.add(before.id, {
    label: "Milk",
    quantity: null,
    unit: null,
  });
  await storage.shopping.prices.add({
    item,
    productId: null,
    price: {
      cents: 115,
      discountCents: 0,
      quantity: 1,
      unit: "piece",
      storeId: store.id,
      brand: "",
      byWeight: false,
    },
  });
}

describe("the running total of a trip (PRX-01 to PRX-03)", () => {
  it("shows no total until a price is known (P5)", async () => {
    mount();
    await screen.findByRole("button", { name: "Tick Eggs" });
    expect(screen.queryByText(/^Total/)).toBeNull();
  });

  it("adds the prices noted and says what is partial or estimated", async () => {
    await knownMilk();
    mount();
    await tick("Eggs");
    type("Price shown (€)", "2,30");
    type("Quantity bought", "12");
    fireEvent.click(screen.getByRole("button", { name: "Save this price" }));
    await closed();
    await tick("Pears");
    fireEvent.click(
      screen.getByRole("button", { name: "Tick without a price" }),
    );
    await closed();
    await tick("Milk");
    fireEvent.click(
      screen.getByRole("button", { name: "Tick without a price" }),
    );
    await closed();
    const line = await screen.findByText("Total €3.45");
    expect(line.parentElement).toHaveTextContent(
      "Total €3.45 · 1 without a price · 1 estimated",
    );
  });
});
