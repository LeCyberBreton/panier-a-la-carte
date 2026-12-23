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

const place = (label, aisle = null) =>
  storage.shopping.items.add(list.id, {
    label,
    quantity: null,
    unit: null,
    aisle,
  });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  await place("Apples", "vegetables");
  await place("Pears", "vegetables");
  await place("Bread", "bakery");
  window.location.hash = `#/shopping/${list.id}/store`;
});

afterEach(async () => {
  delete navigator.wakeLock;
  delete navigator.vibrate;
  await Dexie.delete(`pac-${mode}`);
});

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );

const button = (name) => screen.getByRole("button", { name });
const click = (name) => fireEvent.click(button(name));
const region = (name) => screen.getByRole("region", { name });
// Ticking offers to note a price, which can be left out (REF-14).
const tick = async (name) => {
  click(`Tick ${name}`);
  await screen.findByRole("button", { name: `Price of ${name}` });
};
const stored = async (label) =>
  (await storage.shopping.items.ofList(list.id)).find(
    (item) => item.label === label,
  );

describe("in-store mode", () => {
  it("counts per aisle and in total, without the navigation (CRS-32)", async () => {
    mount();
    expect(await screen.findByText("3 left to get")).toBeVisible();
    expect(
      within(region("Fruit and vegetables")).getByText("2 to take"),
    ).toBeVisible();
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByLabelText("Screen on")).toBeNull();
  });

  it("keeps ticks after the application is closed (CRS-34)", async () => {
    const first = mount();
    await screen.findByText("3 left to get");
    for (const name of ["Apples", "Pears", "Bread"]) {
      await tick(name);
      await screen.findByRole("button", { name: `Untick ${name}` });
    }
    first.unmount();
    mount();
    expect(await screen.findByText("All done!")).toBeVisible();
    expect(region("Already in the basket (3)")).toBeVisible();
  });

  it("moves a ticked item down, without a window, and unticks it at once (CRS-31)", async () => {
    mount();
    await screen.findByText("3 left to get");
    await tick("Bread");
    expect(screen.getByText("2 left to get")).toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
    const before = await stored("Bread");
    expect(before.updatedAt).toBe(before.createdAt);
    click("Untick Bread");
    expect(
      await screen.findByRole("button", { name: "Tick Bread" }),
    ).toBeVisible();
    // Unticking says nothing (P4).
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("undoes the last tick from the bottom of the screen (CRS-31)", async () => {
    mount();
    await screen.findByText("3 left to get");
    await tick("Bread");
    click("Undo");
    expect(
      await screen.findByRole("button", { name: "Tick Bread" }),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("vibrates briefly when an item is ticked, if the phone can (I7)", async () => {
    navigator.vibrate = vi.fn();
    mount();
    await screen.findByText("3 left to get");
    click("Tick Apples");
    expect(navigator.vibrate).toHaveBeenCalledTimes(1);
    expect(navigator.vibrate.mock.calls[0][0]).toBeLessThan(50);
  });

  it("ticks without any vibration where the phone has none (I7)", async () => {
    mount();
    await screen.findByText("3 left to get");
    click("Tick Apples");
    expect(
      await screen.findByRole("button", { name: "Untick Apples" }),
    ).toBeVisible();
  });

  it("says what to do until the first tick only (P3)", async () => {
    mount();
    expect(
      await screen.findByText("Tap the box when the item is in the basket."),
    ).toBeVisible();
    await tick("Bread");
    await screen.findByText("2 left to get");
    expect(
      screen.queryByText("Tap the box when the item is in the basket."),
    ).toBeNull();
  });

  it("marks an item not found or replaced (CRS-36)", async () => {
    mount();
    await screen.findByText("3 left to get");
    click("Not found or replaced: Bread");
    click("Not found");
    expect(
      await screen.findByRole("region", { name: "Not found (1)" }),
    ).toBeVisible();
    click("Not found or replaced: Pears");
    click("Mark as replaced");
    expect(screen.getByRole("alert")).toHaveTextContent("replacement");
    fireEvent.change(screen.getByLabelText("Replaced by"), {
      target: { value: "Quinces" },
    });
    click("Mark as replaced");
    expect(await screen.findByText("Replaced by Quinces")).toBeVisible();
    expect(await stored("Pears")).toMatchObject({
      status: "replaced",
      replacement: "Quinces",
    });
  });

  it("adds an article while shopping (CRS-33)", async () => {
    mount();
    await screen.findByText("3 left to get");
    expect(screen.queryByRole("textbox")).toBeNull();
    click("Add an item");
    const field = screen.getByLabelText("Add an item");
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: "Salt" } });
    click("Add");
    expect(await screen.findByText("4 left to get")).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
  });

  it("keeps the screen on while shopping (CRS-35)", async () => {
    const release = vi.fn();
    const request = vi.fn().mockResolvedValue({ release });
    navigator.wakeLock = { request };
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Shopping options" }),
    );
    const box = await screen.findByLabelText("Screen on");
    expect(box).toBeChecked();
    await waitFor(() => expect(request).toHaveBeenCalledWith("screen"));
    fireEvent.click(box);
    await waitFor(() => expect(release).toHaveBeenCalled());
  });

  it("unticks the choice when the browser refuses the screen lock", async () => {
    navigator.wakeLock = { request: vi.fn().mockRejectedValue(new Error()) };
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Shopping options" }),
    );
    const box = await screen.findByLabelText("Screen on");
    await waitFor(() => expect(box).not.toBeChecked());
  });
});
