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

const PHRASE = "two kilos of apples, some milk and six eggs";
let mode;
let storage;
let list;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  window.location.hash = `#/shopping/${list.id}/add`;
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
  await screen.findByLabelText("Write or dictate");
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const field = () => screen.getByLabelText("Write or dictate");
const say = (value) => fireEvent.change(field(), { target: { value } });
const button = (name) => screen.getByRole("button", { name });
const click = (name) => fireEvent.click(button(name));
const kept = async () =>
  (await storage.shopping.items.ofList(list.id)).map((item) =>
    [item.label, item.quantity, item.unit].filter(Boolean).join(" "),
  );
const expectKept = (wanted) =>
  waitFor(async () => expect((await kept()).sort()).toEqual(wanted));

describe("a phrase said or typed (CRS-16)", () => {
  it("adds one article at once, ready for the next", async () => {
    say("2 l milk");
    fireEvent.keyDown(field(), { key: "Enter" });
    await expectKept(["Milk 2000 ml"]);
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
    const line = (await screen.findByRole("button", { name: "Undo" }))
      .parentElement;
    expect(line).toHaveTextContent("Milk 2 L");
  });

  it("shows several articles, to correct before they are added", async () => {
    say(PHRASE);
    click("OK");
    const sheet = within(
      screen.getByRole("dialog", { name: "Is this right?" }),
    );
    expect(sheet.getAllByRole("listitem")).toHaveLength(3);
    click("More Milk");
    click("Remove Eggs");
    expect(await kept()).toEqual([]);
    click("Add the 2 items");
    await expectKept(["Apples 2000 g", "Milk 2 piece"]);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
    await expectKept([]);
  });

  it("gives the phrase back when it is not right", async () => {
    say(PHRASE);
    click("OK");
    click("Close");
    expect(field()).toHaveValue(PHRASE);
    expect(await kept()).toEqual([]);
  });

  it("keeps the phrase when it could not be saved (UX-05)", async () => {
    vi.spyOn(storage.shopping.items, "add").mockRejectedValue(
      new Error("full"),
    );
    say("milk");
    click("OK");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not be saved",
    );
    expect(field()).toHaveValue("milk");
  });

  it("adds nothing for an empty field", async () => {
    say("  ");
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(screen.queryByRole("button", { name: "OK" })).toBeNull();
    expect(await kept()).toEqual([]);
  });

  it("explains how to dictate, without listening itself", async () => {
    click("How to dictate?");
    const sheet = screen.getByRole("dialog", { name: "How to dictate?" });
    expect(within(sheet).getAllByRole("listitem")).toHaveLength(4);
    expect(sheet).toHaveTextContent("does not use the microphone");
  });
});

describe("drawings to touch (SIM-03)", () => {
  it("counts quick touches, and undoes the last one", async () => {
    const tile = button("Add Bread");
    fireEvent.click(tile);
    fireEvent.click(tile);
    fireEvent.click(tile);
    await waitFor(() => expect(tile).toHaveAccessibleDescription("3"));
    expect(await kept()).toEqual(["Bread 3 piece"]);
    click("Undo");
    await waitFor(() => expect(tile).toHaveAccessibleDescription("2"));
    expect(screen.getByRole("link", { name: "See my list (1)" })).toBeVisible();
  });

  it("refuses to add to a closed list (CRS-50)", async () => {
    await storage.shopping.lists.close(list.id);
    window.location.hash = "#/shopping";
    await screen.findByRole("heading", { name: "Shopping" });
    window.location.hash = `#/shopping/${list.id}/add`;
    expect(await screen.findByText(/^Finished list:/)).toBeVisible();
    expect(screen.queryByLabelText("Write or dictate")).toBeNull();
  });
});
