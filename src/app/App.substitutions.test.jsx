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
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash, language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const entry = (id) => ({ origin: "catalogue", id, customId: null });
const GROUPS = ["fructose", "lactose", "sorbitol", "mannitol", "fructans"];

// Gives an ingredient a full set of invented limits, as a user could.
async function limitGos(id, limitG) {
  for (const group of GROUPS) {
    await storage.ingredients.setLimit(entry(id), group, { free: true });
  }
  await storage.ingredients.setLimit(entry(id), "gos", { limitG });
}

const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const quantity = (name, value) =>
  type(new RegExp(`^Quantity of ${name}`), value);
const PAIR = { fromId: "carrot", toId: "onion", role: "aromatic" };

describe("the replacements on the sheet of an ingredient", () => {
  it("says when there is none, then keeps the one that is added (SUB-04)", async () => {
    mount("#/ingredients/carrot");
    expect(
      await screen.findByText("No replacement yet for this ingredient."),
    ).toBeVisible();
    click("Add a replacement");
    type("Replaced by", "onion");
    type("Grams of replacement for 100 g replaced", "50");
    type("Role in the dish", "binder");
    type("Preparation note (optional)", "Chopped finely");
    click("Save");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByText("onion: 50 g for 100 g")).toBeVisible();
    expect(screen.getByText("Binder · Added by you")).toBeVisible();
    expect(screen.getByText("Chopped finely")).toBeVisible();
    const [saved] = await storage.substitutions.all();
    expect(saved).toMatchObject({
      fromId: "carrot",
      toId: "onion",
      ratio: 0.5,
    });
  });

  it("refuses a quantity that is not above zero", async () => {
    mount("#/ingredients/carrot");
    await screen.findByText("No replacement yet for this ingredient.");
    click("Add a replacement");
    type("Replaced by", "onion");
    type("Grams of replacement for 100 g replaced", "0");
    click("Save");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Write a quantity above zero",
    );
    expect(await storage.substitutions.all()).toEqual([]);
  });

  it("deletes one and brings it back", async () => {
    await storage.substitutions.create({ ...PAIR, ratio: 0.5 });
    mount("#/ingredients/carrot");
    await screen.findByText("onion: 50 g for 100 g");
    click("Delete the replacement by onion");
    expect(
      await screen.findByText(/replacement by “onion” is deleted/),
    ).toBeVisible();
    expect(screen.queryByText("onion: 50 g for 100 g")).toBeNull();
    click("Undo the deletion");
    expect(await screen.findByText("onion: 50 g for 100 g")).toBeVisible();
  });
});

describe("the replacements in the portion trial (SUB-03, SUB-05)", () => {
  beforeEach(async () => {
    await limitGos("carrot", 40);
    await limitGos("onion", 60);
  });

  async function overLimit(ratio) {
    await storage.substitutions.create({ ...PAIR, ratio, note: "Chopped" });
    mount("#/trial/carrot");
    await screen.findByLabelText(/^Quantity of carrot/);
    quantity("carrot", "80");
  }

  it("offers a replacement that makes the portion compatible", async () => {
    await overLimit(0.5);
    expect(screen.getByText("To check")).toBeVisible();
    expect(
      await screen.findByText("Replace carrot with onion (40 g)"),
    ).toBeVisible();
    expect(screen.getByText(/^Aromatic · Chopped$/)).toBeVisible();
  });

  it("does not offer one that is still over the limit", async () => {
    await overLimit(2);
    expect(screen.getByText("To check")).toBeVisible();
    expect(screen.queryByText(/^Replace carrot with onion \(/)).toBeNull();
  });

  it("applies it to a variant and goes back to the original", async () => {
    await overLimit(0.5);
    await screen.findByRole("button", { name: "Replace carrot with onion" });
    click("Replace carrot with onion");
    expect(await screen.findByLabelText(/^Quantity of onion/)).toHaveValue(
      "40",
    );
    expect(screen.queryByLabelText(/^Quantity of carrot/)).toBeNull();
    expect(screen.getByText("Suits")).toBeVisible();
    expect(screen.getByText(/This is a variant of the portion/)).toBeVisible();

    click("Back to the original portion");
    expect(await screen.findByLabelText(/^Quantity of carrot/)).toHaveValue(
      "80",
    );
    expect(screen.queryByText(/This is a variant/)).toBeNull();
    expect(screen.getByText("To check")).toBeVisible();
  });

  it("speaks French", async () => {
    await storage.substitutions.create({ ...PAIR, ratio: 0.5 });
    mount("#/trial/carrot", "fr");
    await screen.findByLabelText(/^Quantité de carotte/);
    type(/^Quantité de carotte/, "80");
    expect(
      await screen.findByText("Remplacer carotte par oignon (40 g)"),
    ).toBeVisible();
  });
});
