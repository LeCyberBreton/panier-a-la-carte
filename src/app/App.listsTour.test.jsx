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

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  window.location.hash = "#/shopping";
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

describe("the tour of the shopping lists (I3)", () => {
  it("starts from Help on the page of the lists, and changes nothing", async () => {
    mount();
    await click("Help, guided tour: the shopping lists, new");
    expect(
      await screen.findByRole("heading", { name: "Create a list" }),
    ).toBeVisible();
    expect(document.querySelector("main")).toHaveAttribute("inert");
    for (const title of ["Open a list", "The prices", "Receive a list"]) {
      await click("Next");
      expect(await screen.findByRole("heading", { name: title })).toBeVisible();
    }
    await click("Finish");
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
    expect(await storage.shopping.lists.all()).toEqual([]);
    expect(await storage.tours.get("shopping-lists")).toMatchObject({
      state: "seen",
    });
  });

  it("is not offered inside a list, which has its own tour", async () => {
    const list = await storage.shopping.lists.create("Week");
    window.location.hash = `#/shopping/${list.id}`;
    mount();
    await screen.findByRole("button", {
      name: /^Help, guided tour: the shopping list,/,
    });
    expect(
      screen.queryByRole("button", { name: /the shopping lists/ }),
    ).toBeNull();
  });

  it("ends when the screen is left", async () => {
    mount();
    await click(/^Help, guided tour/);
    await screen.findByRole("heading", { name: "Create a list" });
    window.location.hash = "#/household";
    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Create a list" }),
      ).toBeNull(),
    );
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
  });
});
