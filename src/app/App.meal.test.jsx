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

// The days of the week tested are still to come (MEN-30).
vi.mock("../domain/menus/today.js", () => ({ today: () => "2026-12-07" }));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  const alex = await storage.people.create({ name: "Alex" });
  const { id } = await storage.weeks.create("2026-12-07", [alex.id]);
  await storage.weeks.setSlot(id, 5, {
    recipeId: "herb-omelette",
    state: "proposed",
  });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash = "#/menus/2026-12-07/5") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const slot = async () => (await storage.weeks.forMonday("2026-12-07")).slots[5];
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const line = () =>
  screen.findByRole("link", { name: "Lunch on Tuesday, December 8" });

describe("the screen of a meal (A15)", () => {
  it("shows the dish, its recipe, and takes it out", async () => {
    mount();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Tuesday lunch" }),
    ).toBeVisible();
    expect(
      await screen.findByRole("heading", { level: 2, name: /omelette/i }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Recipe" })).toHaveAttribute(
      "href",
      "#/recipes/herb-omelette/for/1",
    );
    await click("Take out");
    expect(
      await screen.findByRole("heading", { name: "Choose a dish" }),
    ).toBeVisible();
    expect(await slot()).toMatchObject({ recipeId: null, state: "toFill" });
  });

  it("takes another idea in one touch, and goes back to the week", async () => {
    mount();
    const ideas = await screen.findByRole("list", { name: "Other ideas" });
    const [first] = within(ideas).getAllByRole("button");
    const title = first.getAttribute("aria-label").replace("Choose: ", "");
    fireEvent.click(first);
    expect(await line()).toHaveAccessibleDescription(
      expect.stringContaining(title),
    );
    expect((await slot()).recipeId).not.toBe("herb-omelette");
  });

  it("removes a meal, and puts it back with its dish", async () => {
    mount();
    await click("No meal");
    expect(await line()).toHaveAccessibleDescription("No meal");
    fireEvent.click(await line());
    await click("Put this meal back");
    expect(
      await screen.findByRole("heading", { level: 2, name: /omelette/i }),
    ).toBeVisible();
    expect((await slot()).state).toBe("proposed");
  });

  it("shows a free meal as the dish, and takes it out", async () => {
    const { id } = await storage.weeks.forMonday("2026-12-07");
    await storage.weeks.setSlot(id, 5, { freeText: "Restaurant" });
    mount();
    expect(
      await screen.findByRole("heading", { level: 2, name: "Restaurant" }),
    ).toBeVisible();
    expect(screen.queryByRole("link", { name: "Recipe" })).toBeNull();
    await click("Take out");
    await waitFor(async () => expect((await slot()).freeText).toBe(""));
  });
});
