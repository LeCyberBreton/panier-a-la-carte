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

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  await storage.shopping.items.add(list.id, {
    label: "Apples",
    quantity: 2000,
    unit: "g",
  });
  window.location.hash = `#/shopping/${list.id}`;
});

afterEach(async () => {
  for (const name of ["clipboard", "share", "canShare"]) {
    Reflect.deleteProperty(navigator, name);
  }
  vi.restoreAllMocks();
  await Dexie.delete(`pac-${mode}`);
});

const define = (name, value) =>
  Object.defineProperty(navigator, name, { value, configurable: true });
const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));

const openSheet = async () => {
  mount();
  await click("Send the list");
};

describe("sending a list", () => {
  it("explains how to keep two phones the same (JSN-52)", async () => {
    await openSheet();
    fireEvent.click(
      await screen.findByText("Keep the same list on two phones"),
    );
    expect(screen.getByText(/do not update by themselves/)).toBeVisible();
    expect(screen.getByText("Catch up.")).toBeVisible();
    expect(screen.getByText("The code keeps changing.")).toBeVisible();
  });

  it("says that the code changes only when it does", async () => {
    await openSheet();
    await screen.findByRole("img", { name: "Code of the list" });
    expect(screen.queryByText(/that is normal/)).toBeNull();
  });

  it("says that it is normal for the code to change", async () => {
    for (let index = 0; index < 40; index += 1) {
      await storage.shopping.items.add(list.id, {
        label: `Item ${randomId()}`,
      });
    }
    await openSheet();
    expect(await screen.findByText(/that is normal/)).toBeVisible();
  });

  it("copies the list as a text to paste (JSN-07)", async () => {
    const writeText = vi.fn().mockResolvedValue();
    define("clipboard", { writeText });
    await openSheet();
    await click("Copy the text");
    expect(await screen.findByText(/Text copied/)).toBeVisible();
    const file = JSON.parse(writeText.mock.calls[0][0]);
    expect(file).toMatchObject({
      format: "fodmap-app",
      type: "shopping-list",
      listId: list.id,
    });
    expect(file.tables.shoppingItem.map(({ label }) => label)).toEqual([
      "Apples",
    ]);
  });

  it("downloads a file with a telling name (JSN-01, JSN-03)", async () => {
    const create = vi.fn(() => "blob:test");
    URL.createObjectURL = create;
    URL.revokeObjectURL = vi.fn();
    const click$ = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    await openSheet();
    await click("Download a file");
    expect(await screen.findByText(/File downloaded: courses-/)).toBeVisible();
    expect(click$).toHaveBeenCalled();
  });

  it("offers only what the browser can do (JSN-02)", async () => {
    await openSheet();
    await screen.findByRole("button", { name: "Download a file" });
    expect(
      screen.queryByRole("button", { name: "Send with an app" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Copy the text" })).toBeNull();
  });

  it("sends the file through the share menu, and accepts a cancel", async () => {
    const share = vi.fn().mockResolvedValue();
    define("share", share);
    define("canShare", () => true);
    await openSheet();
    await click("Send with an app");
    await waitFor(() => expect(share).toHaveBeenCalled());
    const [{ files }] = share.mock.calls[0];
    expect(files[0].name).toMatch(/^courses-\d{4}-S\d{2}\.json\.txt$/);
    expect(await screen.findByText(/List sent/)).toBeVisible();

    share.mockRejectedValue(
      Object.assign(new Error("closed"), { name: "AbortError" }),
    );
    await click("Send with an app");
    await waitFor(() => expect(screen.queryByText(/List sent/)).toBeNull());
    expect(screen.queryByText(/could not be sent/)).toBeNull();
  });

  it("says when the sending failed", async () => {
    define("clipboard", {
      writeText: vi.fn().mockRejectedValue(new Error("no")),
    });
    await openSheet();
    await click("Copy the text");
    expect(await screen.findByText(/could not be sent/)).toBeVisible();
  });

  it("shows the code of the list at once (JSN-50)", async () => {
    await openSheet();
    expect(
      await screen.findByRole("img", { name: "Code of the list" }),
    ).toBeVisible();
  });
});
