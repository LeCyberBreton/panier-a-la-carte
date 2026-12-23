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
  for (const label of ["Eggs", "Pears"]) {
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
const closed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

// Ticks an item and notes its price, or none.
async function take(name, price) {
  fireEvent.click(await screen.findByRole("button", { name: `Tick ${name}` }));
  const note = await screen.findByRole("button", { name: `Price of ${name}` });
  if (price) {
    fireEvent.click(note);
    await screen.findByRole("dialog");
    type("Price shown (€)", price);
    type("Quantity bought", "1");
    fireEvent.click(button("Save this price"));
  }
  await closed();
}

async function pay(amount) {
  fireEvent.click(
    await screen.findByRole("button", { name: "Go to the till" }),
  );
  await screen.findByRole("dialog");
  type("Amount paid (€)", amount);
  fireEvent.click(button("Check"));
}

describe("the till (2.4)", () => {
  it("opens once an item is taken, and keeps a checkout within the tolerance", async () => {
    mount();
    await screen.findByRole("button", { name: "Tick Eggs" });
    expect(screen.queryByRole("button", { name: "Go to the till" })).toBeNull();
    await take("Eggs", "2,30");
    await pay("2,90");
    expect(await screen.findByText("Checkout saved.")).toBeVisible();
    const [kept] = await storage.shopping.checkouts.ofList(list.id);
    expect(kept).toMatchObject({
      storeId: store.id,
      expectedCents: 230,
      paidCents: 290,
      missing: 0,
    });
    expect(kept.itemIds).toHaveLength(1);
    fireEvent.click(button("Done"));
    await closed();
    // Everything taken is paid: nothing more to pay for now (C1).
    expect(screen.queryByRole("button", { name: "Go to the till" })).toBeNull();
  });

  it("asks to check the receipt beyond the tolerance, and saves on demand", async () => {
    mount();
    await take("Eggs", "2,30");
    await pay("5");
    expect(
      await screen.findByText(
        "Paid €2.70 more than expected, beyond €1.00: check the receipt.",
      ),
    ).toBeVisible();
    fireEvent.click(button("Save the checkout"));
    expect(await screen.findByText("Checkout saved.")).toBeVisible();
  });

  it("cannot conclude on a partial total", async () => {
    mount();
    await take("Eggs", null);
    await pay("2");
    expect(
      await screen.findByText(
        "Partial total (1 without a price): no conclusion possible.",
      ),
    ).toBeVisible();
  });

  it("says what is wrong with the amount", async () => {
    mount();
    await take("Eggs", "2,30");
    await pay("");
    expect(
      await screen.findByText("Give the amount paid, for example 23.40."),
    ).toBeVisible();
  });

  it("closes the list when nothing is left, and undoes it (C7)", async () => {
    mount();
    await take("Eggs", "2,30");
    await take("Pears", "1,20");
    await pay("3,50");
    expect(
      await screen.findByText("Checkout saved, list closed."),
    ).toBeVisible();
    expect((await storage.shopping.lists.get(list.id)).state).toBe("closed");
    const sheet = screen.getByRole("dialog");
    fireEvent.click(within(sheet).getByRole("button", { name: "Undo" }));
    await waitFor(async () =>
      expect((await storage.shopping.lists.get(list.id)).state).toBe("open"),
    );
    expect(await storage.shopping.checkouts.ofList(list.id)).toEqual([]);
  });
});

describe("the tolerance at the till (C4)", () => {
  it("is 1 € unless chosen on the household screen", async () => {
    window.location.hash = "#/household/settings";
    mount();
    const select = await screen.findByLabelText(
      "Difference accepted at the till",
    );
    await waitFor(() => expect(select).toHaveValue("100"));
    fireEvent.change(select, { target: { value: "200" } });
    await waitFor(async () =>
      expect(await storage.settings.getCheckoutTolerance()).toBe(200),
    );
  });
});
