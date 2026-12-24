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
let store;
let list;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const { stores, lists, items } = storage.shopping;
  await storage.settings.setPriceEntry(false);
  store = await stores.create("Store A");
  list = await lists.create("Week");
  const more = { quantity: null, unit: null };
  await items.add(list.id, { label: "Leeks", aisle: "vegetables", ...more });
  await items.add(list.id, { label: "Bread", aisle: "bakery", ...more });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await Dexie.delete(`pac-${mode}`);
});

const mount = (hash) => {
  window.location.hash = hash;
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const read = async () => (await storage.shopping.stores.all())[0];
const ticks = () => storage.shopping.stores.noteTick;

// The bread is taken a minute before the leeks.
async function shop() {
  const clock = Date.now();
  const time = vi.spyOn(Date, "now").mockReturnValue(clock);
  const noted = vi.spyOn(storage.shopping.stores, "noteTick");
  mount(`#/shopping/${list.id}/store/${store.id}`);
  await click("Tick Bread");
  await waitFor(() => expect(ticks()).toHaveBeenCalledTimes(1));
  await noted.mock.results[0].value;
  time.mockReturnValue(clock + 60_000);
  await click("Tick Leeks");
  await click("I have paid");
  await screen.findByText("Shopping done!");
}

describe("the path in a store", () => {
  it("orders the aisles for the next trip, and says so (CRS-26)", async () => {
    await shop();
    expect(await screen.findByText(/^Next time, the aisles/)).toBeVisible();
    expect((await read()).aisleOrder[0]).toBe("bakery");
    await click("Undo");
    await waitFor(async () =>
      expect((await read()).aisleOrder[0]).toBe("vegetables"),
    );
  });

  it("asks before changing an order set by hand (CRS-28)", async () => {
    const { stores } = storage.shopping;
    await stores.moveAisle(store.id, "drinks", -1);
    // The trip before went the same way.
    vi.spyOn(Date, "now").mockReturnValueOnce(Date.now() - 600_000);
    await stores.noteTick(store.id, "b");
    await stores.noteTick(store.id, "v");
    await stores.learnTrip(store.id, [
      { id: "b", aisle: "bakery" },
      { id: "v", aisle: "vegetables" },
    ]);
    await shop();
    expect(await screen.findByText("You walk in another order.")).toBeVisible();
    expect((await read()).aisleOrder[0]).toBe("vegetables");
    await click("Yes, change");
    expect(await screen.findByText(/^Next time, the aisles/)).toBeVisible();
    expect((await read()).aisleOrder[0]).toBe("bakery");
  });

  it("ends the trip even when nothing can be learned", async () => {
    vi.spyOn(storage.shopping.stores, "learnTrip").mockRejectedValue(
      new Error("full"),
    );
    await shop();
    expect(screen.queryByText(/^Next time, the aisles/)).toBeNull();
  });

  it("shows in the stores who sets the order (CRS-27)", async () => {
    mount("#/household/stores");
    await click("Aisles of Store A");
    expect(screen.getByLabelText("The way I walk")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Set by me"));
    await waitFor(() =>
      expect(screen.getByLabelText("Set by me")).toBeChecked(),
    );
    expect((await read()).orderBy).toBe("hand");
  });
});
