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
import { buildSharedList } from "../domain/sharing/sharedList.js";
import { listToFrames } from "../features/sharing/codes/listCodes.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

// What the camera sees, one code after the other: jsdom has no pictures.
const { seen } = vi.hoisted(() => ({ seen: [] }));
vi.mock("../features/sharing/codes/readCode.js", () => ({
  createReader: () => () => seen.shift() ?? null,
}));

let mode;
let storage;
let list;
let track;
let getUserMedia;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Week");
  await storage.shopping.items.add(list.id, {
    label: "Apples",
    quantity: 2000,
    unit: "g",
  });
  seen.length = 0;
  track = { stop: vi.fn() };
  getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [track] });
  Object.defineProperty(navigator, "mediaDevices", {
    value: { getUserMedia },
    configurable: true,
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  window.location.hash = "#/receive";
});

afterEach(async () => {
  Reflect.deleteProperty(navigator, "mediaDevices");
  vi.restoreAllMocks();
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

// Shows to the camera the list held here, changed as on another phone.
async function show(change) {
  const { tables } = await storage.shopping.sharing.read(list.id);
  const content = change({ listId: list.id, tables: structuredClone(tables) });
  const file = buildSharedList(content, new Date().toISOString());
  seen.push(...(await listToFrames(file)));
}
const asAnotherList = ({ tables }) => {
  const listId = randomId();
  tables.shoppingList[0].id = listId;
  Object.assign(tables.shoppingItem[0], { id: randomId(), listId });
  return { listId, tables };
};
const later = () => new Date(Date.now() + 60_000).toISOString();

describe("receiving a list with the camera", () => {
  it("opens a list new here at once, and undoes it (FUS-40)", async () => {
    await show(asAnotherList);
    mount();
    expect(
      await screen.findByRole("heading", { name: "List received!" }),
    ).toBeVisible();
    expect(await storage.shopping.lists.all()).toHaveLength(2);
    expect(track.stop).toHaveBeenCalled();
    expect(screen.getByText("Keep the same list on two phones")).toBeVisible();
    await click("Undo");
    expect(await screen.findByText("Last merge undone.")).toBeVisible();
    expect(await storage.shopping.lists.all()).toHaveLength(1);
  });

  it("no longer offers to undo once the list was changed (FUS-41)", async () => {
    await show(asAnotherList);
    mount();
    await screen.findByRole("button", { name: "Undo" });
    await click("Edit Apples");
    const sheet = within(await screen.findByRole("dialog"));
    fireEvent.change(sheet.getByLabelText("Item"), {
      target: { value: "Pears" },
    });
    fireEvent.click(sheet.getByRole("button", { name: "OK" }));
    await screen.findByRole("button", { name: "Edit Pears" });
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("shows what changes in a list already here, then makes it", async () => {
    await show(({ listId, tables }) => {
      const [apples] = tables.shoppingItem;
      const pears = { ...apples, id: randomId(), label: "Pears" };
      Object.assign(apples, { quantity: 3000, updatedAt: later() });
      return { listId, tables: { ...tables, shoppingItem: [apples, pears] } };
    });
    mount();
    expect(
      await screen.findByRole("heading", { name: "2 changes" }),
    ).toBeVisible();
    expect(screen.getByText("3 kg instead of 2 kg")).toBeVisible();
    expect(screen.getByText("New · 2 kg")).toBeVisible();
    expect(await labels(list.id)).toEqual(["Apples"]);
    await click("Update my list");
    await screen.findByRole("heading", { name: "List received!" });
    expect(await labels(list.id)).toEqual(["Apples", "Pears"]);
  });

  it("says what is left aside, and leads to the lines (FUS-01)", async () => {
    await show(({ listId, tables }) => {
      const time = later();
      Object.assign(tables.shoppingItem[0], { updatedAt: time });
      tables.shoppingItem[0].deletedAt = time;
      return { listId, tables };
    });
    mount();
    expect(
      await screen.findByText(/1 other line needs your say/),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Update my list" })).toBeNull();
    await click("Choose line by line");
    expect(
      await screen.findByRole("checkbox", { name: /Apples/ }),
    ).not.toBeChecked();
  });

  it("leads to the list when nothing changes", async () => {
    await show((content) => content);
    mount();
    expect(
      await screen.findByText("Your list is already up to date."),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Open the list" })).toHaveAttribute(
      "href",
      `#/shopping/${list.id}`,
    );
    expect(
      screen.queryByRole("button", { name: "Choose line by line" }),
    ).toBeNull();
  });

  it("asks which list receives when the list was closed here", async () => {
    await storage.shopping.lists.close(list.id);
    await show((content) => content);
    mount();
    expect(await screen.findByLabelText("Add to the list")).toBeVisible();
  });

  it("keeps looking past a code that is not a list", async () => {
    mount();
    await screen.findByText(/tap “Send the list”/);
    seen.push(new TextEncoder().encode("https://example.org"));
    expect(
      await screen.findByText("This code is not a shopping list."),
    ).toBeVisible();
    await show(asAnotherList);
    expect(
      await screen.findByRole("heading", { name: "List received!" }),
    ).toBeVisible();
  });

  it("says when the camera is refused, and keeps the file (NAV-02)", async () => {
    getUserMedia.mockRejectedValueOnce(new Error("NotAllowedError"));
    mount();
    expect(await screen.findByText("The camera is blocked")).toBeVisible();
    expect(screen.getByLabelText("Choose the file received")).toBeVisible();
    await click("Try again");
    expect(
      await screen.findByRole("heading", { name: "Aim at the code" }),
    ).toBeVisible();
  });

  it("lets the camera go when the screen is left", async () => {
    mount();
    await screen.findByRole("heading", { name: "Aim at the code" });
    await waitFor(() =>
      expect(HTMLMediaElement.prototype.play).toHaveBeenCalled(),
    );
    await click("Close");
    await waitFor(() => expect(window.location.hash).toBe("#/shopping"));
    await waitFor(() => expect(track.stop).toHaveBeenCalled());
  });
});
