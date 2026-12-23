import { fireEvent, render, screen } from "@testing-library/react";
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

// Two prices are never noted within the same millisecond.
const later = () => new Promise((resolve) => setTimeout(resolve, 5));

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const { stores, lists, items, prices } = storage.shopping;
  const north = await stores.create("North shop");
  const south = await stores.create("South shop");
  list = await lists.create("Week");
  const eggs = await items.add(list.id, {
    label: "Eggs",
    quantity: null,
    unit: null,
  });
  const price = (storeId, cents) => ({
    cents,
    discountCents: 0,
    quantity: 12,
    unit: "piece",
    storeId,
    brand: "Meadow",
    byWeight: false,
  });
  const first = await prices.add({
    item: eggs,
    productId: null,
    price: price(north.id, 230),
  });
  await later();
  await prices.add({
    item: eggs,
    productId: first.productId,
    price: price(south.id, 215),
  });
  await items.add(list.id, { label: "eggs ", quantity: 12, unit: "piece" });
  window.location.hash = `#/shopping/${list.id}`;
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );

describe("the cheapest store known (CRS-25)", () => {
  it("is told when an item still to buy is touched", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Edit Eggs" }));
    expect(screen.getByText(/Cheapest known: South shop/)).toBeVisible();
  });
});
