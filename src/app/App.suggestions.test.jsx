import { fireEvent, render, screen } from "@testing-library/react";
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
  window.location.hash = "";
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
// A new list opens at once (P12).
async function openNewList(name) {
  click("New list");
  type("Name of the new list", name);
  click("Create the list");
  await screen.findByLabelText("Write or dictate");
}

// Back from the screen that adds items to the list.
const seeList = async () =>
  fireEvent.click(await screen.findByRole("link", { name: /^See my list/ }));

const suggestion = (name) => screen.queryByRole("button", { name });
const value = (label) => screen.getByLabelText(label).value;

describe("suggestions while typing (CRS-15)", () => {
  it("fills the name with the food that is touched", async () => {
    mount();
    await openNewList("Week");
    type("Write or dictate", "bell");
    click("bell pepper");
    expect(value("Write or dictate")).toBe("bell pepper");
    expect(suggestion("bell pepper")).toBeNull();
    click("OK");
    await seeList();
    await screen.findByRole("button", { name: "Edit Bell pepper" });
    expect(screen.getByRole("heading", { name: /vegetables/i })).toBeTruthy();
  });

  it("adds a name that the catalogue does not know", async () => {
    mount();
    await openNewList("Week");
    type("Write or dictate", "Lamp");
    expect(screen.queryByRole("list", { name: "Suggested foods" })).toBeNull();
    click("OK");
    await seeList();
    await screen.findByRole("button", { name: "Edit Lamp" });
  });

  it("offers them in the store too", async () => {
    mount();
    await openNewList("Week");
    type("Write or dictate", "Lamp");
    click("OK");
    await seeList();
    fireEvent.click(
      await screen.findByRole("link", { name: "Start shopping" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Add an item" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "zucc" },
    });
    click("zucchini");
    expect(screen.getByRole("textbox").value).toBe("zucchini");
  });
});
