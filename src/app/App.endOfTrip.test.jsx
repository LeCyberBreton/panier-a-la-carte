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

const place = (label, more = {}) =>
  storage.shopping.items.add(list.id, {
    ...{ label, quantity: null, unit: null, ...more },
  });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  await storage.settings.setPriceEntry(false);
  list = await storage.shopping.lists.create("Week");
  await place("Eggs");
  await place("Pears", { quantity: 2000, unit: "g", ingredientId: "pear" });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (path = `${list.id}/store`) => {
  window.location.hash = `#/shopping/${path}`;
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const allDone = () => screen.findByRole("heading", { name: "All done!" });
const stateOf = async ({ id }) => (await storage.shopping.lists.get(id)).state;
const open = async () =>
  (await storage.shopping.lists.all()).filter(({ state }) => state === "open");
const labels = async ({ id }) =>
  (await storage.shopping.items.ofList(id)).map(({ label }) => label);

describe("the end of a trip, all taken (CRS-52)", () => {
  it("says so by itself after the last tick, and closes the list once paid", async () => {
    mount();
    await click("Tick Eggs");
    await click("Tick Pears");
    await allDone();
    expect(screen.getByText("2 items in the basket.")).toBeVisible();
    await click("I have paid");
    expect(await screen.findByText("Shopping done!")).toBeVisible();
    expect(await stateOf(list)).toBe("closed");
    expect(await storage.shopping.checkouts.ofList(list.id)).toEqual([]);
  });

  it("goes back to the trip when it is undone (UX-02)", async () => {
    mount();
    await click("Tick Eggs");
    await click("Tick Pears");
    await click("I have paid");
    await click("Undo");
    await waitFor(() =>
      expect(screen.queryByText("Shopping done!")).toBeNull(),
    );
    expect(await stateOf(list)).toBe("open");
  });

  it("adds something forgotten, then says it is over again", async () => {
    mount();
    await click("Tick Eggs");
    await click("Tick Pears");
    await click("I forgot something");
    const field = screen.getByLabelText("Add an item");
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: "Salt" } });
    await click("Add");
    await click("Tick Salt");
    await allDone();
    expect(screen.getByText("3 items in the basket.")).toBeVisible();
  });
});

describe("the end of a trip, with items left (CRS-52)", () => {
  // Only the eggs are taken.
  async function finish() {
    mount();
    expect(
      await screen.findByRole("button", { name: "Add an item" }),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Finish" })).toBeNull();
    await click("Tick Eggs");
    await click("Finish");
    const left = await screen.findByRole("region", {
      name: "1 item not taken",
    });
    expect(within(left).getByText("Pears")).toBeVisible();
  }

  it("keeps them for next time in a list of their own", async () => {
    await finish();
    await click("Finish shopping");
    expect(
      await screen.findByText("Kept for next time: “Missing: Week”"),
    ).toBeVisible();
    expect(await stateOf(list)).toBe("closed");
    const [next] = await open();
    expect(await storage.shopping.items.ofList(next.id)).toMatchObject([
      { label: "Pears", quantity: 2000, ingredientId: "pear", status: "todo" },
    ]);
    await click("Undo");
    await waitFor(async () =>
      expect(await open()).toMatchObject([{ id: list.id }]),
    );
  });

  it("forgets them on demand", async () => {
    await finish();
    fireEvent.click(screen.getByLabelText("Forget these items"));
    await click("Finish shopping");
    await screen.findByText("Shopping done!");
    expect(await open()).toEqual([]);
  });

  it("keeps the total paid if one is typed, and undoes it with the rest", async () => {
    await finish();
    const total = screen.getByLabelText("Total paid (€, optional)");
    fireEvent.change(total, { target: { value: "abc" } });
    await click("Finish shopping");
    expect(
      screen.getByText("Give the amount paid, for example 23.40."),
    ).toBeVisible();
    fireEvent.change(total, { target: { value: "12,50" } });
    await click("Finish shopping");
    expect(
      await screen.findByRole("link", { name: "Check the receipt" }),
    ).toBeVisible();
    const kept = () => storage.shopping.checkouts.ofList(list.id);
    expect(await kept()).toMatchObject([{ paidCents: 1250, missing: 1 }]);
    await click("Undo");
    await waitFor(async () => expect(await kept()).toEqual([]));
  });

  it("undoes what was done when a step fails", async () => {
    vi.spyOn(storage.shopping.reception, "finish").mockRejectedValue(
      new Error("full"),
    );
    await finish();
    fireEvent.change(screen.getByLabelText("Total paid (€, optional)"), {
      target: { value: "5" },
    });
    await click("Finish shopping");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not be saved",
    );
    expect(await storage.shopping.checkouts.ofList(list.id)).toEqual([]);
    expect(await stateOf(list)).toBe("open");
  });
});

describe("a list for two stores (CRS-23)", () => {
  let store;

  beforeEach(async () => {
    store = await storage.shopping.stores.create("Corner shop");
    const other = await storage.shopping.stores.create("Market");
    await place("Leeks", { storeId: other.id });
  });

  it("stays open for the other one, without what is forgotten", async () => {
    mount(`${list.id}/store/${store.id}`);
    await click("Tick Eggs");
    await click("Finish");
    fireEvent.click(screen.getByLabelText("Forget these items"));
    await click("Finish shopping");
    await screen.findByText("Shopping done!");
    expect(await stateOf(list)).toBe("open");
    expect((await labels(list)).sort()).toEqual(["Eggs", "Leeks"]);
    await click("Undo");
    await waitFor(async () => expect(await labels(list)).toHaveLength(3));
  });

  it("keeps the rest on the same list", async () => {
    mount(`${list.id}/store/${store.id}`);
    await click("Tick Eggs");
    await click("Finish");
    await click("Finish shopping");
    await screen.findByText("Shopping done!");
    expect(await open()).toHaveLength(1);
    expect((await labels(list)).sort()).toEqual(["Eggs", "Leeks", "Pears"]);
  });
});
