import { fireEvent, render, screen, within } from "@testing-library/react";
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

const mount = (hash = "#/trial", language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const FREE = { free: true };
const entry = (id) => ({ origin: "catalogue", id, customId: null });

// Gives an ingredient a full set of invented limits, as a user could.
async function limitGos(id, limitG) {
  for (const group of [
    "fructose",
    "lactose",
    "sorbitol",
    "mannitol",
    "fructans",
  ]) {
    await storage.ingredients.setLimit(entry(id), group, FREE);
  }
  await storage.ingredients.setLimit(entry(id), "gos", { limitG });
}

const quantity = (name, value) =>
  fireEvent.change(screen.getByLabelText(new RegExp(`^Quantity of ${name}`)), {
    target: { value },
  });
const setStatus = (group, status) =>
  fireEvent.change(screen.getByLabelText(group), { target: { value: status } });
const verdict = () => screen.getByRole("region", { name: "Verdict" });

describe("the portion trial", () => {
  it("is reached from the sheet of an ingredient, which starts the portion", async () => {
    mount("#/ingredients/carrot");
    fireEvent.click(
      await screen.findByRole("link", { name: "Try it in a portion" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Portion trial" }),
    ).toBeVisible();
    expect(await screen.findByLabelText(/^Quantity of carrot/)).toBeVisible();
  });

  it("asks for the dry weight of rice, before cooking", async () => {
    mount("#/trial/white-rice");
    const field = await screen.findByLabelText(/^Quantity of white rice/);
    expect(field).toHaveAccessibleDescription("Dry weight, before cooking");
  });

  it("never calls an ingredient without values harmless", async () => {
    mount("#/trial/carrot");
    await screen.findByLabelText(/^Quantity of carrot/);
    quantity("carrot", "100");
    expect(within(verdict()).getByText("Not evaluated")).toBeVisible();
    expect(
      within(verdict()).getAllByText(/carrot: content unknown/),
    ).toHaveLength(4);
  });

  it("says the saturated fat is unknown rather than zero", async () => {
    mount("#/trial/egg");
    await screen.findByLabelText(/^Quantity of egg/);
    quantity("egg", "2");
    const fat = screen.getByRole("region", { name: "Saturated fat" });
    expect(within(fat).getByText("egg: saturated fat unknown")).toBeVisible();
    expect(
      within(fat).getByText(/^At least 0 g of saturated fat/),
    ).toBeVisible();
  });

  it("adds up the saturated fat that the catalogue gives", async () => {
    mount("#/trial/butter");
    await screen.findByLabelText(/^Quantity of butter/);
    quantity("butter", "20");
    const fat = screen.getByRole("region", { name: "Saturated fat" });
    expect(
      within(fat).getByText("11.08 g of saturated fat in the portion"),
    ).toBeVisible();
    expect(within(fat).getByText("butter: 11.08 g")).toBeVisible();
  });

  it("asks for a quantity before saying anything", async () => {
    mount("#/trial/carrot");
    expect(
      await screen.findByText(/Add an ingredient and its quantity/),
    ).toBeVisible();
    expect(screen.queryByRole("region", { name: "Verdict" })).toBeNull();
  });

  it("says that the rule is approximate and not validated", async () => {
    mount("#/trial");
    expect(
      await screen.findByText(/approximate and has not been validated/),
    ).toBeVisible();
  });
});

describe("the calculation on a portion", () => {
  beforeEach(async () => {
    await limitGos("carrot", 40);
    await limitGos("onion", 60);
  });

  async function twoBeans(first, second) {
    mount("#/trial/carrot");
    await screen.findByLabelText(/^Quantity of carrot/);
    fireEvent.change(screen.getByLabelText("Ingredient to add"), {
      target: { value: "onion" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    quantity("carrot", first);
    quantity("onion", second);
  }

  it("signals two ingredients that are each under their limit but not together", async () => {
    await twoBeans("30", "30");
    expect(within(verdict()).getByText("To check")).toBeVisible();
    expect(within(verdict()).getByText(/GOS .*: 1.25 of 1/)).toBeVisible();
    expect(within(verdict()).getByText("passed")).toBeVisible();
    expect(within(verdict()).getByText("carrot: 0.75")).toBeVisible();
    expect(within(verdict()).getByText("onion: 0.5")).toBeVisible();
  });

  it("says compatible under the limit, and counts a moderate sub-group twice", async () => {
    await twoBeans("10", "10");
    expect(within(verdict()).getByText("Suits")).toBeVisible();
    quantity("carrot", "40");
    quantity("onion", "40");
    expect(within(verdict()).getByText("To check")).toBeVisible();
    setStatus(/^GOS/, "moderate");
    expect(within(verdict()).getByText("Suits")).toBeVisible();
  });

  it("says nothing is limited when the person tolerates everything", async () => {
    await twoBeans("500", "500");
    for (const group of [
      "Excess fructose",
      "Lactose",
      "Sorbitol",
      "Mannitol",
      "Fructans",
      /^GOS/,
    ]) {
      setStatus(group, "tolerated");
    }
    expect(within(verdict()).getByText("Suits")).toBeVisible();
    expect(
      within(verdict()).getByText(/No sub-group is limited/),
    ).toBeVisible();
  });

  it("removes a line", async () => {
    await twoBeans("30", "30");
    fireEvent.click(screen.getByRole("button", { name: "Remove onion" }));
    expect(screen.queryByLabelText(/^Quantity of onion/)).toBeNull();
    expect(within(verdict()).getByText("Suits")).toBeVisible();
  });
});

describe("a limit of zero", () => {
  it("makes the portion incompatible whatever the quantity", async () => {
    await limitGos("carrot", 0);
    mount("#/trial/carrot", "fr");
    await screen.findByLabelText(/^Quantité de carotte/);
    fireEvent.change(screen.getByLabelText(/^Quantité de carotte/), {
      target: { value: "1" },
    });
    const panel = screen.getByRole("region", { name: "Verdict" });
    expect(within(panel).getByText("Incompatible")).toBeVisible();
    expect(
      within(panel).getByText("carotte : aucune quantité admise"),
    ).toBeVisible();
  });
});
