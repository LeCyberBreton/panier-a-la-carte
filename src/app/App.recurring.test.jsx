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
let first;
let second;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const { lists, items } = storage.shopping;
  first = await lists.create("Week one");
  second = await lists.create("Week two");
  await items.add(first.id, { label: "Milk", quantity: 1000, unit: "ml" });
  window.location.hash = `#/shopping/${first.id}`;
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const labels = async (id) =>
  (await storage.shopping.items.ofList(id)).map((one) => one.label);

describe("recurring items (CRS-07)", () => {
  it("marks an item as recurring, and does not offer it where it is", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Edit Milk" }));
    const star = await screen.findByRole("button", {
      name: "Often bought: Milk",
    });
    expect(star).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(star);
    await waitFor(() => expect(star).toHaveAttribute("aria-pressed", "true"));
    expect(await storage.shopping.recurring.all()).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Add Milk" })).toBeNull();
  });

  it("offers the item on a list that lacks it", async () => {
    await storage.shopping.recurring.add({
      label: "Milk",
      quantity: 1000,
      unit: "ml",
    });
    window.location.hash = `#/shopping/${second.id}`;
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Add Milk" }));
    expect(await screen.findByText("1 L")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "More Milk" }));
    expect(screen.getByText("1.25 L")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Add to the list" }));
    await waitFor(async () =>
      expect(await labels(second.id)).toEqual(["Milk"]),
    );
    const [milk] = await storage.shopping.items.ofList(second.id);
    expect(milk).toMatchObject({ quantity: 1250, unit: "ml" });
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Add Milk" })).toBeNull(),
    );
  });

  it("stops offering an item that is unmarked", async () => {
    await storage.shopping.recurring.add({
      label: "Milk",
      quantity: 1000,
      unit: "ml",
    });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Edit Milk" }));
    const star = await screen.findByRole("button", {
      name: "Often bought: Milk",
    });
    await waitFor(() => expect(star).toHaveAttribute("aria-pressed", "true"));
    fireEvent.click(star);
    await waitFor(() => expect(star).toHaveAttribute("aria-pressed", "false"));
    expect(await storage.shopping.recurring.all()).toEqual([]);
  });
});
