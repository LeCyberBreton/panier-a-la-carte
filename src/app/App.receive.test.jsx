import { fireEvent, render, screen } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { buildSharedList } from "../domain/sharing/sharedList.js";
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
  await storage.shopping.items.add(list.id, {
    label: "Apples",
    quantity: 2000,
    unit: "g",
  });
  window.location.hash = "#/receive";
});

afterEach(async () => {
  await Dexie.delete(`pac-${mode}`);
});

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const labels = async (id) =>
  (await storage.shopping.items.ofList(id)).map((item) => item.label).sort();

// What another phone would send: its list with Apples and Pears. The lines keep
// the identifiers of the Apples here unless the list is another one.
async function received(listId = list.id) {
  const { tables } = await storage.shopping.sharing.read(list.id);
  const [here] = tables.shoppingItem;
  const apples = listId === list.id ? here : { ...here, id: randomId() };
  const pears = { ...here, id: randomId(), label: "Pears", quantity: 3 };
  const content = {
    listId,
    tables: {
      ...tables,
      shoppingList: tables.shoppingList.map((r) => ({ ...r, id: listId })),
      shoppingItem: [apples, pears].map((r) => ({ ...r, listId })),
    },
  };
  return JSON.stringify(buildSharedList(content, new Date().toISOString()));
}
const paste = async (text) => {
  fireEvent.change(await screen.findByLabelText(/paste the text/), {
    target: { value: text },
  });
  await click("Check");
};

describe("receiving a list", () => {
  it("adds the new line to the same list, then undoes it (FUS-05, FUS-06)", async () => {
    mount();
    await paste(await received());
    expect(
      await screen.findByRole("checkbox", { name: /Pears/ }),
    ).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Apples/ })).not.toBeChecked();
    expect(screen.getByLabelText("Add to the list")).toHaveValue(list.id);
    await click("Merge");
    expect(await screen.findByText("List merged.")).toBeVisible();
    expect(await labels(list.id)).toEqual(["Apples", "Pears"]);
    await click("Undo the last merge");
    expect(await screen.findByText("Last merge undone.")).toBeVisible();
    expect(await labels(list.id)).toEqual(["Apples"]);
  });

  it("merges once for two taps, so that it can still be undone (FUS-06)", async () => {
    mount();
    await paste(await received());
    const merge = await screen.findByRole("button", { name: "Merge" });
    fireEvent.click(merge);
    fireEvent.click(merge);
    await screen.findByText("List merged.");
    await new Promise((resolve) => setTimeout(resolve, 100));
    await click("Undo the last merge");
    await screen.findByText("Last merge undone.");
    expect(await labels(list.id)).toEqual(["Apples"]);
  });

  it("writes nothing for a line that is unchecked (FUS-01)", async () => {
    mount();
    await paste(await received());
    fireEvent.click(await screen.findByRole("checkbox", { name: /Pears/ }));
    expect(screen.getByRole("button", { name: "Merge" })).toBeDisabled();
  });

  it("makes a new list when the list is not known here (CRS-14)", async () => {
    mount();
    const other = randomId();
    await paste(await received(other));
    expect(await screen.findByLabelText("Add to the list")).toHaveValue("new");
    await click("Merge");
    await screen.findByText("List merged.");
    expect(await labels(other)).toEqual(["Apples", "Pears"]);
    expect(await labels(list.id)).toEqual(["Apples"]);
  });

  it("refuses a text that is not a list and changes nothing (JSN-08)", async () => {
    mount();
    await paste("not a list");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No data was changed.",
    );
    expect(await labels(list.id)).toEqual(["Apples"]);
  });

  describe("duplicates", () => {
    // Another phone typed the same article under its own identifier.
    async function sentCarrots(quantity, updatedAt) {
      const { tables } = await storage.shopping.sharing.read(list.id);
      const [here] = tables.shoppingItem;
      const carrots = {
        ...here,
        id: "their-carrots",
        label: " APPLES ",
        quantity,
        updatedAt,
      };
      const content = {
        listId: list.id,
        tables: { ...tables, shoppingItem: [carrots] },
      };
      return JSON.stringify(buildSharedList(content, new Date().toISOString()));
    }
    const quantities = async () =>
      (await storage.shopping.items.ofList(list.id))
        .map((item) => item.quantity)
        .sort((a, b) => a - b);
    const first = new Date().toISOString();
    const later = new Date(Date.now() + 60_000).toISOString();

    it("adds up by default and remembers it (FUS-12, FUS-13)", async () => {
      mount();
      await paste(await sentCarrots(300, first));
      expect(await screen.findByLabelText("Add up")).toBeChecked();
      await click("Merge");
      await screen.findByText("List merged.");
      expect(await quantities()).toEqual([2300]);
      window.location.hash = "#/receive";
      await paste(await sentCarrots(300, first));
      expect(await screen.findByText(/Already merged/)).toBeVisible();
      expect(screen.getByRole("button", { name: "Merge" })).toBeDisabled();
    });

    it("replaces the old part by a newer version (FUS-13)", async () => {
      mount();
      await paste(await sentCarrots(300, first));
      await click("Merge");
      await screen.findByText("List merged.");
      await paste(await sentCarrots(400, later));
      expect(await screen.findByText(/Contribution updated/)).toBeVisible();
      await click("Merge");
      await screen.findByText("List merged.");
      expect(await quantities()).toEqual([2400]);
    });

    it("takes the quantity typed", async () => {
      mount();
      await paste(await sentCarrots(300, first));
      fireEvent.click(await screen.findByLabelText("Choose the quantity"));
      fireEvent.change(screen.getByLabelText("Quantity"), {
        target: { value: "2,5" },
      });
      await click("Merge");
      await screen.findByText("List merged.");
      expect(await quantities()).toEqual([2500]);
    });

    it("cannot merge while the typed quantity is not a number", async () => {
      mount();
      await paste(await sentCarrots(300, first));
      fireEvent.click(await screen.findByLabelText("Choose the quantity"));
      fireEvent.change(screen.getByLabelText("Quantity"), {
        target: { value: "abc" },
      });
      expect(screen.getByRole("button", { name: "Merge" })).toBeDisabled();
    });
  });
});
