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

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  store = await storage.shopping.stores.create("Corner shop");
  for (const label of ["Milk", "Pears", "Bread"]) {
    await storage.shopping.items.add(list.id, {
      label,
      quantity: null,
      unit: null,
    });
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
const button = (name) => screen.getByRole("button", { name });
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

// Ticks an item and notes its price.
async function take(name, price) {
  fireEvent.click(await screen.findByRole("button", { name: `Tick ${name}` }));
  fireEvent.click(
    await screen.findByRole("button", { name: `Price of ${name}` }),
  );
  await screen.findByRole("dialog");
  type("Price shown (€)", price);
  type("Quantity bought", "1");
  fireEvent.click(button("Save this price"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
}

// Pays more than expected, then opens the check of the receipt.
async function payAndCheck(amount) {
  await take("Milk", "1,15");
  await take("Pears", "2,49");
  fireEvent.click(await screen.findByRole("button", { name: "Finish" }));
  fireEvent.click(button("Finish shopping"));
  fireEvent.click(
    await screen.findByRole("button", { name: "Note the total paid" }),
  );
  await screen.findByRole("dialog");
  type("Amount paid (€)", amount);
  fireEvent.click(button("Check"));
  fireEvent.click(
    await screen.findByRole("button", { name: "Check the receipt" }),
  );
  await screen.findByLabelText("Pears on the receipt");
}

describe("the receipt check (2.4, PRX-20 to PRX-25)", () => {
  it("explains the difference by the anomalies, and keeps the receipt prices (C6)", async () => {
    mount();
    await payAndCheck("10,19");
    expect(
      screen.getByText("Expected €3.64 · paid €10.19 · difference €6.55"),
    ).toBeVisible();
    // Everything matches until told otherwise (C2).
    expect(screen.getByLabelText("Milk on the receipt")).toHaveValue("match");
    type("Milk on the receipt", "repeated");
    type("Number of times", "2");
    type("Pears on the receipt", "price");
    type("Price on the receipt (€)", "2,99");
    type("Article on the receipt", "Batteries");
    type("Price (€)", "4,90");
    fireEvent.click(button("Add the line"));
    expect(
      await screen.findByText("Explained by the anomalies: €6.55"),
    ).toBeVisible();
    expect(screen.getByText("Left unexplained: €0.00")).toBeVisible();

    fireEvent.click(button("Summary for the desk"));
    const desk = await screen.findByRole("dialog");
    for (const line of [
      "Milk: charged 2 times, €1.15 too much",
      "Pears: €2.99 instead of €2.49, difference €0.50",
      "Batteries: not bought, €4.90",
      "Total of the anomalies: €6.55",
    ]) {
      expect(within(desk).getByText(line)).toBeVisible();
    }
    fireEvent.click(within(desk).getByRole("button", { name: "Close" }));

    fireEvent.click(button("Save the check"));
    expect(
      await screen.findByText(
        "Check saved; the receipt prices are the last ones known.",
      ),
    ).toBeVisible();
    const [checkout] = await storage.shopping.checkouts.ofList(list.id);
    const items = await storage.shopping.items.ofList(list.id);
    const milk = items.find(({ label }) => label === "Milk");
    expect(checkout.receipt.marks).toMatchObject({
      [milk.id]: { kind: "repeated", times: 2 },
    });
    expect(checkout.receipt.extras).toMatchObject([
      { label: "Batteries", cents: 490 },
    ]);
    const records = await storage.shopping.prices.records();
    expect(records.filter(({ origin }) => origin === "receipt")).toMatchObject([
      { cents: 299, storeId: store.id },
    ]);
  });

  it("says what is missing before saving", async () => {
    mount();
    await payAndCheck("5");
    type("Pears on the receipt", "price");
    fireEvent.click(button("Save the check"));
    expect(
      await screen.findByText(
        "Give the price read on the receipt, for example 2.99.",
      ),
    ).toBeVisible();
    const [checkout] = await storage.shopping.checkouts.ofList(list.id);
    expect(checkout.receipt).toBeNull();
  });

  it("says when the checkout no longer exists", async () => {
    window.location.hash = `#/shopping/${list.id}/receipt/gone`;
    mount();
    expect(
      await screen.findByText("This checkout no longer exists."),
    ).toBeVisible();
  });
});
