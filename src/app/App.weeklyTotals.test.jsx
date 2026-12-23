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
import { addDays, localDate, mondayOf } from "../domain/menus/dates.js";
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
let corner;
let drive;
const monday = mondayOf(localDate());

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  corner = await storage.shopping.stores.create("Corner shop");
  drive = await storage.shopping.stores.create("Drive");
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

const pay = (date, paidCents, storeId = corner.id) =>
  storage.shopping.checkouts.add({
    listId: list.id,
    storeId,
    date,
    itemIds: [],
    expectedCents: paidCents,
    missing: 0,
    estimated: 0,
    discountCents: 0,
    paidCents,
  });

// An item taken, with the price noted for it or none.
async function taken(label, cents, storeId = drive.id) {
  const item = await storage.shopping.items.add(list.id, {
    label,
    quantity: null,
    unit: null,
  });
  await storage.shopping.items.setPurchase(item.id, { status: "taken" });
  if (cents) {
    const price = { cents, discountCents: 0, quantity: 1, unit: "piece" };
    await storage.shopping.prices.add({
      item,
      productId: null,
      price: { ...price, storeId },
    });
  }
}

const weeks = async () =>
  within(
    await screen.findByRole("region", { name: "Spending by week" }),
  ).findAllByRole("listitem");

describe("the weekly totals (2.4, PRX-30 to PRX-33)", () => {
  it("shows each week, compared with the one before", async () => {
    await pay(monday, 4000);
    await pay(addDays(monday, -7), 3500);
    mount("#/prices");
    const [now, before] = await weeks();
    expect(now).toHaveTextContent("€40.00");
    expect(now).toHaveTextContent("€5.00 more than the week before");
    expect(before).toHaveTextContent("€35.00");
  });

  it("counts the prices noted without a checkout, and says it is partial", async () => {
    await pay(monday, 1000);
    await taken("Milk", 230);
    await taken("Pears", null);
    mount("#/prices");
    const [now] = await weeks();
    expect(now).toHaveTextContent("€12.30");
    expect(now).toHaveTextContent("Prices noted");
    expect(now).toHaveTextContent("Partial: 1 without a price");
  });

  it("counts only the store looked at (PRX-31)", async () => {
    await pay(monday, 1000);
    await taken("Milk", 230);
    mount(`#/prices/${drive.id}`);
    const [now] = await weeks();
    expect(now).toHaveTextContent("€2.30");
  });

  it("shows four weeks, then more on demand", async () => {
    for (let week = 0; week < 6; week += 1) {
      await pay(addDays(monday, -7 * week), 100 * (week + 1));
    }
    mount("#/prices");
    expect(await weeks()).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    await waitFor(async () => expect(await weeks()).toHaveLength(6));
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  });

  it("says when nothing was bought", async () => {
    mount("#/prices");
    expect(
      await screen.findByText(
        "No purchase yet. Note the total paid at the end of the shopping, or prices in the store mode.",
      ),
    ).toBeVisible();
  });
});
