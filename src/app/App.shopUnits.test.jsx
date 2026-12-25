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
import { amounts } from "../features/sharing/receive/amounts.js";
import { countText } from "../features/shopping/shopUnits.js";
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

const asked = (ingredientId, label, quantity) =>
  storage.shopping.items.add(list.id, {
    ...{ ingredientId, label, quantity, unit: "g", aisle: "vegetables" },
    ...{ fromWeek: true, weekQuantity: quantity },
  });

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  list = await storage.shopping.lists.create("Semaine");
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (path = "", language = "fr") => {
  window.location.hash = `#/shopping/${list.id}${path}`;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const onlyItem = async () =>
  (await storage.shopping.items.ofList(list.id)).at(0);

describe("quantities as in a shop (CRS-17)", () => {
  it("counts what the menus ask for, and keeps its weight", async () => {
    await asked("onion", "oignon", 75);
    await asked("parsley", "persil", 5);
    await asked("zucchini", "courgette", 600);
    await asked("spinach", "épinards", 300);
    mount();
    expect(await screen.findByText("1 oignon")).toBeVisible();
    expect(screen.getByText("1 bouquet")).toBeVisible();
    expect(screen.getByText("3 courgettes")).toBeVisible();
    expect(screen.getByText("300 g")).toBeVisible();
    expect(await onlyItem()).toMatchObject({ quantity: 75, unit: "g" });
    fireEvent.click(screen.getByRole("button", { name: /oignon/ }));
    expect(screen.getByText("Il en faut environ 75 g")).toBeVisible();
  });

  it("counts while shopping too, in the language of the screen", async () => {
    await asked("lemon", "lemon", 90);
    mount("/store", "en");
    expect(await screen.findByText("2 lemons")).toBeVisible();
  });

  it("shows a weight typed by hand as it was typed", async () => {
    await storage.shopping.items.add(list.id, {
      ...{ ingredientId: "carrot", label: "carottes" },
      ...{ quantity: 500, unit: "g", aisle: "vegetables" },
    });
    mount();
    expect(await screen.findByText("500 g")).toBeVisible();
  });

  it("changes the number of pieces, or goes back to a weight", async () => {
    await asked("onion", "oignon", 75);
    mount();
    const open = async () => {
      fireEvent.click(await screen.findByRole("button", { name: /oignon/ }));
      return within(screen.getByRole("dialog"));
    };
    const confirm = (sheet) =>
      fireEvent.click(sheet.getByRole("button", { name: "OK" }));

    let sheet = await open();
    expect(sheet.getByLabelText(/^Quantité/)).toHaveValue("1");
    expect(sheet.getByLabelText("Unité")).toHaveDisplayValue("oignons");
    confirm(sheet);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await onlyItem()).toMatchObject({ quantity: 75 });

    sheet = await open();
    fireEvent.change(sheet.getByLabelText(/^Quantité/), {
      target: { value: "3" },
    });
    confirm(sheet);
    expect(await screen.findByText("3 oignons")).toBeVisible();
    expect(await onlyItem()).toMatchObject({ quantity: 330, unit: "g" });

    sheet = await open();
    fireEvent.change(sheet.getByLabelText(/^Quantité/), {
      target: { value: "500" },
    });
    fireEvent.change(sheet.getByLabelText("Unité"), {
      target: { value: "g" },
    });
    confirm(sheet);
    expect(await screen.findByText("500 g")).toBeVisible();
  });

  it("adds one more piece when its drawing is touched", async () => {
    await asked("tomato", "tomates", 180);
    mount("/add");
    const tile = await screen.findByRole("button", { name: /Ajouter Tomate/i });
    fireEvent.click(tile);
    await waitFor(async () =>
      expect(await onlyItem()).toMatchObject({ quantity: 369, unit: "g" }),
    );
    expect(await screen.findAllByText("3 tomates")).not.toHaveLength(0);
  });
});

describe("a list received, counted as in a shop", () => {
  const texts = {
    item: (item) => countText(item, "fr"),
    quantity: (quantity, unit) => `${quantity} ${unit}`,
  };
  const line = (before, after) => {
    const one = (quantity) => ({
      ...{ ingredientId: "onion", label: "oignon", unit: "g" },
      ...{ quantity, weekQuantity: quantity, contributions: [] },
    });
    return { effect: "changed", local: one(before), incoming: one(after) };
  };

  it("writes the count before and after", () => {
    expect(amounts(line(75, 200), {}, texts)).toBe("1 oignon → 2 oignons");
  });

  it("writes the weights when the count hides the change", () => {
    expect(amounts(line(75, 100), {}, texts)).toBe("75 g → 100 g");
  });
});
