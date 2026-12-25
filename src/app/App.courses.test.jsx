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

const MONDAY = "2026-12-07";
// The dinner of the Monday, among the 28 meals.
const DINNER = 3;
let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const alex = await storage.people.create({ name: "Alex" });
  await storage.weeks.create(MONDAY, [alex.id]);
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const dinner = async () =>
  (await storage.weeks.forMonday(MONDAY)).slots[DINNER];
const kinds = async () => (await dinner()).extras.map((extra) => extra.kind);
const chooseDish = async () => {
  const [idea] = await screen.findAllByRole("button", { name: /^Choose: / });
  fireEvent.click(idea);
};

describe("the cheese and the dessert of the menus", () => {
  it("come with a dish chosen by hand, and can be changed (MEN-34)", async () => {
    mount(`#/menus/${MONDAY}/${DINNER}`);
    await chooseDish();
    await waitFor(async () =>
      expect(await kinds()).toEqual(["cheese", "dessert"]),
    );
    // The line of the week names them.
    const line = await screen.findByRole("link", { name: /Dinner .*Monday/ });
    await waitFor(() =>
      expect(within(line).getByText(/^\+ .+, .+/)).toBeVisible(),
    );
    window.location.hash = `#/menus/${MONDAY}/${DINNER}`;
    const cheese = await screen.findByLabelText("Cheese");
    fireEvent.change(cheese, { target: { value: "roquefort" } });
    await waitFor(async () =>
      expect((await dinner()).extras).toContainEqual(
        expect.objectContaining({ kind: "cheese", ingredientId: "roquefort" }),
      ),
    );
    fireEvent.change(screen.getByLabelText("Dessert"), {
      target: { value: "" },
    });
    await waitFor(async () =>
      expect((await dinner()).extras).toContainEqual(
        expect.objectContaining({ kind: "dessert", off: true }),
      ),
    );
  });

  it("have no cheese once turned off in the settings (MEN-36)", async () => {
    const { unmount } = mount("#/household/settings");
    const label = "Propose cheese at lunch and dinner";
    const goat = await screen.findByLabelText("Goat");
    await waitFor(() => expect(goat).toBeChecked());
    fireEvent.click(goat);
    await waitFor(async () =>
      expect((await storage.settings.getCheese()).skipped).toEqual(["goat"]),
    );
    fireEvent.click(screen.getByLabelText(label));
    await waitFor(async () =>
      expect((await storage.settings.getCheese()).on).toBe(false),
    );
    expect(screen.queryByLabelText("Goat")).toBeNull();
    unmount();
    mount(`#/menus/${MONDAY}/${DINNER}`);
    await chooseDish();
    await waitFor(async () => expect(await kinds()).toEqual(["dessert"]));
  });
});

describe("the category of an ingredient of one's own (CAT-08)", () => {
  it("is chosen when it is added, and changed on its sheet", async () => {
    mount("#/ingredients");
    fireEvent.click(
      await screen.findByRole("button", { name: "Add my own ingredient" }),
    );
    const choose = (label, value) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    choose("Name", "Invented cheese");
    choose("Category", "cheese");
    choose("Kind", "soft");
    choose("Milk", "sheep");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const saved = async () => (await storage.ingredients.all())[0];
    await waitFor(async () =>
      expect(await saved()).toMatchObject({
        category: "cheese",
        cheeseTypes: ["soft", "sheep"],
      }),
    );
    window.location.hash = `#/ingredients/${(await saved()).id}`;
    const category = await screen.findByLabelText("Category");
    expect(category).toHaveValue("cheese");
    fireEvent.change(category, { target: { value: "dessert" } });
    await waitFor(async () =>
      expect(await saved()).toMatchObject({
        category: "dessert",
        cheeseTypes: [],
      }),
    );
  });
});
