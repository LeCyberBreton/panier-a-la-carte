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
let list;

const place = (label, quantity = null, unit = null) =>
  storage.shopping.items.add(list.id, { label, quantity, unit, aisle: null });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  await place("Apples", 2000, "g");
  await place("Bread");
  await place("Salt");
  window.location.hash = `#/shopping/${list.id}/drive`;
});

afterEach(async () => {
  Reflect.deleteProperty(navigator, "clipboard");
  await Dexie.delete(`pac-${mode}`);
});

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const button = (name) => screen.findByRole("button", { name });
const click = async (name) => fireEvent.click(await button(name));
// Items made in the same millisecond have no fixed order.
const LINES = ["Apples : 2 kg", "Bread", "Salt"];
const lines = (text) => text.split("\n").sort();
const status = async (label) =>
  (await storage.shopping.items.ofList(list.id)).find(
    (item) => item.label === label,
  ).status;

describe("drive mode", () => {
  it("copies the list as text (CRS-40)", async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    mount();
    await click("Copy the list");
    expect(await screen.findByText("List copied.")).toBeVisible();
    expect(lines(writeText.mock.calls[0][0])).toEqual(LINES);
  });

  it("shows the text when the browser refuses to copy", async () => {
    mount();
    await click("Copy the list");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Copying failed",
    );
    expect(lines(screen.getByLabelText("Text of the list").value)).toEqual(
      LINES,
    );
  });

  it("puts articles in the basket and takes them out (CRS-41)", async () => {
    mount();
    await click("In basket: Bread");
    await waitFor(async () => expect(await status("Bread")).toBe("inCart"));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "In basket: Bread" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    await click("In basket: Bread");
    await waitFor(async () => expect(await status("Bread")).toBe("todo"));
  });

  it("makes a list of what is missing when the reception ends (CRS-42, CRS-43)", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "2. Reception" }),
    );
    expect(await button("Confirm the reception")).toBeDisabled();
    expect(screen.getByText("3 items left to deal with.")).toBeVisible();
    await click("Received: Apples");
    await click("Received: Bread");
    await click("Missing or replaced: Salt");
    fireEvent.click(await screen.findByRole("button", { name: "Not found" }));
    expect(await screen.findByText("Missing")).toBeVisible();
    await click("Confirm the reception");
    const link = await screen.findByRole("link", {
      name: "Open “Missing: Week”",
    });
    expect(link).toBeVisible();
    const all = await storage.shopping.lists.all();
    expect(all.map(({ name, state }) => [name, state])).toEqual([
      ["Week", "closed"],
      ["Missing: Week", "open"],
    ]);
    const missing = await storage.shopping.items.ofList(all[1].id);
    expect(missing.map(({ label, status: s }) => [label, s])).toEqual([
      ["Salt", "todo"],
    ]);

    await click("Undo the confirmation");
    await waitFor(async () =>
      expect(
        (await storage.shopping.lists.all()).map(({ name }) => name),
      ).toEqual(["Week"]),
    );
    expect((await storage.shopping.lists.all())[0].state).toBe("open");
  });

  it("accepts a replacement as received", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "2. Reception" }),
    );
    await click("Missing or replaced: Bread");
    fireEvent.change(await screen.findByLabelText("Replaced by"), {
      target: { value: "Rolls" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mark as replaced" }));
    expect(await screen.findByText("Replaced by Rolls")).toBeVisible();
    expect(await status("Bread")).toBe("replaced");
  });

  it("is only read once the list is closed", async () => {
    await storage.shopping.lists.close(list.id);
    mount();
    expect(await screen.findByText(/Finished list/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Copy the list" })).toBeNull();
  });

  it("opens from the list", async () => {
    window.location.hash = `#/shopping/${list.id}`;
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "More options" }),
    );
    fireEvent.click(screen.getByRole("link", { name: "Drive mode" }));
    expect(
      await screen.findByRole("heading", { name: "Week · drive" }),
    ).toBeVisible();
  });
});
