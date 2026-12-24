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

import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { randomId } from "../data/records.js";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  window.location.hash = "#/shopping";
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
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

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const items = () => screen.getByRole("region", { name: "Items" });

// Opens a list with a name of its own.
async function openNewList(name) {
  const { id } = await storage.shopping.lists.create(name);
  window.location.hash = `#/shopping/${id}`;
  await screen.findByRole("heading", { name });
}

// Adds an item from the list, and comes back to it.
async function addItem(label, quantity = "") {
  fireEvent.click(screen.getByRole("link", { name: "Add an item" }));
  await screen.findByLabelText("Write or dictate");
  type("Write or dictate", `${quantity} ${label}`);
  click("OK");
  // Kept before leaving: the list reads its items once, when it opens.
  await screen.findByRole("button", { name: "Undo" });
  fireEvent.click(await screen.findByRole("link", { name: /^See my list/ }));
  await screen.findByRole("heading", { name: "Week" });
  await within(items()).findByText(label, { exact: false });
}

describe("shopping lists", () => {
  it("explains the first step, then keeps several lists (CRS-09)", async () => {
    await storage.shopping.lists.create("Party");
    const first = mount();
    expect(await screen.findByRole("link", { name: "Party" })).toBeVisible();
    first.unmount();
    const [party] = await storage.shopping.lists.all();
    await storage.shopping.lists.remove(party.id);
    mount();
    expect(await screen.findByText(/^No list yet/)).toBeInTheDocument();
  });

  it("creates a list in one tap, with no name to type (P12)", async () => {
    const names = async () =>
      (await storage.shopping.lists.all()).map(({ name }) => name);
    const back = async () => {
      window.location.hash = "#/shopping";
      await screen.findByRole("list", { name: "My lists" });
    };
    mount();
    click("New list");
    // It opens where items are added.
    await screen.findByLabelText("Write or dictate");
    expect(await names()).toEqual(["My list"]);
    // One still empty is used again; else its name says which it is.
    await back();
    click("New list");
    await screen.findByLabelText("Write or dictate");
    expect(await names()).toEqual(["My list"]);
    const [first] = await storage.shopping.lists.all();
    await storage.shopping.items.add(first.id, { label: "Milk" });
    await back();
    click("New list");
    await screen.findByLabelText("Write or dictate");
    expect(await names()).toEqual(["My list", "My list 2"]);
  });

  it("starts the shopping from the lists, once they hold something", async () => {
    const { lists, items: stored } = storage.shopping;
    const week = await lists.create("Week");
    await lists.create("Party");
    await stored.add(week.id, { label: "Milk" });
    mount();
    expect(
      await screen.findByRole("link", { name: "Start shopping: Week" }),
    ).toHaveAttribute("href", `#/shopping/${week.id}/store`);
    expect(
      screen.queryByRole("link", { name: "Start shopping: Party" }),
    ).toBeNull();
    expect(screen.getByText("1 item")).toBeVisible();
  });

  it("removes a list and puts it back (UX-02)", async () => {
    await storage.shopping.lists.create("Week");
    mount();
    await screen.findByRole("link", { name: "Week" });
    click("Delete Week");
    expect(await screen.findByText("List “Week” deleted.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Week" })).toBeNull();
    click("Undo the deletion");
    expect(await screen.findByRole("link", { name: "Week" })).toBeVisible();
  });

  it("renames a list", async () => {
    mount();
    await openNewList("Week");
    click("More options");
    click("Rename the list");
    type("Name of the list", "Weekend");
    click("OK");
    expect(
      await screen.findByRole("heading", { name: "Weekend" }),
    ).toBeVisible();
  });

  it("says when a list does not exist", async () => {
    window.location.hash = "#/shopping/unknown";
    mount();
    expect(await screen.findByText(/does not exist/)).toBeVisible();
  });
});

describe("shopping items", () => {
  beforeEach(async () => {
    mount();
    await openNewList("Week");
  });

  it("adds free items, with or without a quantity (CRS-06)", async () => {
    await addItem("Soap");
    await addItem("Carrots", "1.2 kg");
    await addItem("Eggs", "12");
    expect(items()).toHaveTextContent("Carrots 1.2 kg");
    expect(items()).toHaveTextContent("Eggs 12 pieces");
  });

  it("says which field to correct", async () => {
    await addItem("Milk");
    click("Edit Milk");
    type("Item", " ");
    click("OK");
    expect(screen.getByRole("alert")).toHaveTextContent("name of the item");
    type("Item", "Milk");
    type("Quantity (optional)", "two");
    click("OK");
    expect(screen.getByRole("alert")).toHaveTextContent("positive number");
    expect(screen.getByLabelText("Item")).toHaveValue("Milk");
  });

  it("changes an item, starting from what it holds", async () => {
    await addItem("Carrots", "1.2 kg");
    click("Edit Carrots");
    const row = within(within(items()).getByRole("listitem"));
    expect(row.getByLabelText("Quantity (optional)")).toHaveValue("1.2");
    expect(row.getByLabelText("Unit")).toHaveValue("kg");
    fireEvent.change(row.getByLabelText("Quantity (optional)"), {
      target: { value: "500" },
    });
    fireEvent.change(row.getByLabelText("Unit"), { target: { value: "g" } });
    fireEvent.click(row.getByRole("button", { name: "OK" }));
    await waitFor(() => expect(items()).toHaveTextContent("Carrots 500 g"));
  });

  it("closes an item without changing it", async () => {
    await addItem("Carrots", "1.2 kg");
    click("Edit Carrots");
    const sheet = within(screen.getByRole("dialog", { name: "Carrots" }));
    fireEvent.change(sheet.getByLabelText("Quantity (optional)"), {
      target: { value: "3" },
    });
    click("Close");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(items()).toHaveTextContent("Carrots 1.2 kg");
  });

  it("counts the items, then shows the progress once one is taken", async () => {
    await addItem("Soap");
    await addItem("Bread");
    expect(await screen.findByText("2 items")).toBeVisible();
    expect(screen.queryByRole("progressbar")).toBeNull();
    const [list] = await storage.shopping.lists.all();
    const [first] = await storage.shopping.items.ofList(list.id);
    await storage.shopping.items.setPurchase(first.id, { status: "taken" });
    window.location.hash = "#/shopping";
    fireEvent.click(await screen.findByRole("link", { name: "Week" }));
    await screen.findByRole("region", { name: "Items" });
    expect(screen.getByText("1 item left to get")).toBeVisible();
    expect(screen.getByRole("progressbar")).toBeVisible();
  });

  it("removes an item and puts it back (UX-02)", async () => {
    await addItem("Soap");
    click("Edit Soap");
    click("Delete Soap");
    expect(await screen.findByText("“Soap” deleted.")).toBeVisible();
    expect(within(items()).queryByRole("listitem")).toBeNull();
    click("Undo the deletion");
    expect(await within(items()).findByText("Soap")).toBeVisible();
  });
});

describe("navigation", () => {
  it("goes from the lists to the household, under More, and back", async () => {
    mount();
    fireEvent.click(screen.getByRole("link", { name: "More" }));
    fireEvent.click(await screen.findByRole("link", { name: "Household" }));
    expect(
      await screen.findByRole("heading", { name: "Household" }),
    ).toBeVisible();
    const nav = within(
      screen.getByRole("navigation", { name: "Main navigation" }),
    );
    expect(nav.getByRole("link", { name: "More" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(nav.getByRole("link", { name: "Shopping" }));
    expect(
      await screen.findByRole("heading", { name: "Shopping" }),
    ).toBeVisible();
  });
});

describe("the way to the store (I5)", () => {
  it("waits for a first item", async () => {
    mount();
    await openNewList("Week");
    expect(screen.queryByRole("link", { name: "Start shopping" })).toBeNull();
    await addItem("Apples", "2 kg");
    expect(
      await screen.findByRole("link", { name: "Start shopping" }),
    ).toBeVisible();
  });
});

describe("closed lists (CRS-50)", () => {
  it("keeps a closed list apart, to read and to reopen", async () => {
    mount();
    await openNewList("Week");
    await addItem("Apples", "2 kg");
    click("More options");
    click("Mark the list as finished");
    expect(await screen.findByText(/Finished list/)).toBeVisible();
    expect(screen.getByText("Apples")).toBeVisible();
    click("More options");
    expect(
      screen.queryByRole("button", { name: "Rename the list" }),
    ).toBeNull();
    click("Close");
    expect(screen.queryByRole("link", { name: "Add an item" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Start shopping" })).toBeNull();

    fireEvent.click(screen.getByRole("link", { name: "My lists" }));
    const closed = await screen.findByRole("list", { name: "Finished lists" });
    expect(within(closed).getByRole("link", { name: "Week" })).toBeVisible();
    expect(
      screen.queryByRole("list", { name: "My lists" })?.children,
    ).toHaveLength(0);

    fireEvent.click(within(closed).getByRole("link", { name: "Week" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "More options" }),
    );
    click("Reopen the list");
    expect(
      await screen.findByRole("link", { name: "Add an item" }),
    ).toBeVisible();
  });
});
