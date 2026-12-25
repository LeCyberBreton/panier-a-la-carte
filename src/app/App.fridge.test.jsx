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
const DINNER = 3;
let mode;
let storage;
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash = "#/fridge") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const click = async (name, role = "button") =>
  fireEvent.click(await screen.findByRole(role, { name }));
const go = async (name) => {
  const link = await screen.findByRole("link", { name });
  fireEvent.click(link);
  window.location.hash = link.getAttribute("href");
};
const dishes = async () =>
  within(await screen.findByRole("list", { name: "Dish ideas" }));
const dinner = async () =>
  (await storage.weeks.forMonday(MONDAY))?.slots[DINNER];

// The page of a dish, reached by ticking foods.
async function open(dish, ...foods) {
  for (const food of foods) {
    await click(food);
  }
  await go(/^See the dishes/);
  await go(dish);
  await screen.findByRole("heading", { level: 1, name: dish });
}
const GRATIN = ["Potatoes", "Cheese", "Milk", "Butter"];

describe("ticking what is left (DIS-01)", () => {
  it("starts from the home page when nothing is planned tonight", async () => {
    mount("#/home");
    await go(/^Nothing planned tonight/);
    expect(
      await screen.findByRole("button", { name: "Carrots" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("link", { name: /^See the dishes/ })).toBeNull();
    await click("Carrots");
    expect(screen.getByRole("button", { name: "Carrots" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("link", { name: "See the dishes (1 food)" }),
    ).toBeVisible();
  });

  it("is not offered at home without dinners, but is in the recipes", async () => {
    await storage.settings.setMealPlanned("dinner", false);
    const { unmount } = mount("#/home");
    await screen.findByRole("link", { name: "Choose my menus" });
    expect(screen.queryByText("Nothing planned tonight")).toBeNull();
    unmount();
    mount("#/recipes");
    expect(
      await screen.findByRole("link", { name: "Cook what I have left" }),
    ).toHaveAttribute("href", "#/fridge");
  });

  it("finds the other foods, and takes those of last time again", async () => {
    const { unmount } = mount();
    await click("Other foods");
    fireEvent.change(screen.getByLabelText("Search a food"), {
      target: { value: "turnip" },
    });
    await click("Turnip");
    await go(/^See the dishes/);
    await waitFor(async () =>
      expect(await storage.settings.getFridgeFoods()).toEqual(["turnip"]),
    );
    unmount();
    mount();
    await click("Same as last time");
    expect(
      await screen.findByRole("button", { name: "Turnip" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

describe("the dishes proposed (DIS-02 to DIS-05)", () => {
  it("says what is missing, and puts first what is to finish", async () => {
    mount();
    for (const food of ["Carrots", ...GRATIN]) {
      await click(food);
    }
    await go(/^See the dishes/);
    const first = async () => (await dishes()).getAllByRole("listitem")[0];
    expect(await first()).toHaveTextContent("You have everything");
    fireEvent.click(screen.getByRole("checkbox", { name: "Carrots" }));
    expect(await first()).toHaveTextContent(/carrot/i);
    expect(await first()).toHaveTextContent("Missing: ");
  });

  it("leaves out what an allergic guest cannot eat, and says why", async () => {
    await storage.people.setCriteria(alex.id, { allergens: ["milk"] });
    mount();
    for (const food of GRATIN) {
      await click(food);
    }
    await go(/^See the dishes/);
    expect((await dishes()).queryByText("You have everything")).toBeNull();
    expect(screen.getByText(/dishes left out/)).toBeVisible();
    expect(screen.getAllByText(/Alex/).length).toBeGreaterThan(0);
  });
});

describe("a dish made with what is left", () => {
  it("puts what is missing on a list, and can take it back", async () => {
    mount();
    await open(/potato gratin/, "Potatoes", "Milk");
    await click("Add to my list");
    expect(await screen.findByText("Added to “My list”")).toBeVisible();
    const [list] = await storage.shopping.lists.all();
    const labels = async () =>
      (await storage.shopping.items.ofList(list.id)).map((i) => i.label);
    expect(await labels()).toContain("Butter");
    await click("Undo");
    await screen.findByRole("button", { name: "Add to my list" });
    expect(await labels()).toEqual([]);
  });

  it("uses the list of the week when there is one", async () => {
    const week = await storage.weeks.create(MONDAY, [alex.id]);
    await storage.shopping.lists.create("The week", week.id);
    mount();
    await open(/potato gratin/, "Potatoes", "Milk");
    await click("Add to my list");
    expect(await screen.findByText("Added to “The week”")).toBeVisible();
  });

  it("becomes the dinner of today, buys nothing, and can be undone", async () => {
    mount();
    await open(/potato gratin/, ...GRATIN);
    await click("Cook tonight");
    expect(await screen.findByText("Planned for tonight")).toBeVisible();
    expect(window.location.hash).toBe("#/home");
    expect(await screen.findByRole("link", { name: /^Tonight/ })).toBeVisible();
    expect(await screen.findByText("Nothing to buy")).toBeVisible();
    expect(await dinner()).toMatchObject({
      state: "proposed",
      guests: [alex.id],
    });
    await click("Undo");
    expect(await screen.findByText("Nothing planned tonight")).toBeVisible();
    expect(await dinner()).toMatchObject({ recipeId: null, state: "toFill" });
  });

  it("says which dish it replaces, and gives it back", async () => {
    const week = await storage.weeks.create(MONDAY, [alex.id]);
    await storage.weeks.setSlot(week.id, DINNER, {
      recipeId: "herb-omelette",
      state: "locked",
    });
    mount();
    await open(/potato gratin/, ...GRATIN);
    expect(screen.getByText(/^Replaces tonight’s dish: /)).toBeVisible();
    await click("Cook tonight");
    await click("Undo");
    await waitFor(async () =>
      expect(await dinner()).toMatchObject({
        recipeId: "herb-omelette",
        state: "locked",
      }),
    );
  });
});

describe("with nobody in the household yet (DIS-06)", () => {
  const eggs = () =>
    screen.getByText("Egg").closest("li").textContent.replace("Egg", "");

  beforeEach(() => storage.people.remove(alex.id));

  it("is offered on the home page from the first day", async () => {
    mount("#/home");
    expect(
      await screen.findByRole("link", { name: /^Nothing planned tonight/ }),
    ).toHaveAttribute("href", "#/fridge");
  });

  it("asks for how many, and opens tonight's recipe for them", async () => {
    mount();
    await open(/omelette/i, "Eggs");
    expect(screen.getByText("2 people")).toBeVisible();
    expect(eggs()).toMatch(/^4/);
    await click("One person less");
    expect(await screen.findByText("1 person")).toBeVisible();
    expect(eggs()).toMatch(/^2/);
    await click("Cook tonight");
    expect(
      await screen.findByRole("link", { name: /^Tonight/ }),
    ).toHaveAttribute("href", "#/recipes/herb-omelette/for/1");
    // The first day still asks its questions.
    expect(await storage.people.all()).toEqual([]);
  });

  it("takes back what was on the list for another number", async () => {
    mount();
    await open(/omelette/i, "Eggs");
    await click("Add to my list");
    await screen.findByText("Added to “My list”");
    await click("One person more");
    await screen.findByText("3 people");
    const [list] = await storage.shopping.lists.all();
    expect(await storage.shopping.items.ofList(list.id)).toEqual([]);
    expect(
      screen.getByRole("button", { name: "Add to my list" }),
    ).toBeVisible();
  });

  it("asks nothing once the household is known", async () => {
    await storage.people.create({ name: "Kim" });
    mount();
    await open(/omelette/i, "Eggs");
    expect(screen.getByText(/^For 1 person/)).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "One person more" }),
    ).toBeNull();
  });
});
