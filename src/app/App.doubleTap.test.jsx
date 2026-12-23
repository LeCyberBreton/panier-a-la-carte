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
import { recipeFields } from "../domain/recipes/fixtures.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// The days of the week tested are still to come (MEN-30).
vi.mock("../domain/menus/today.js", () => ({ today: () => "2026-12-07" }));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

const MONDAY = "2026-12-07";
const NO_QUANTITY = { quantity: null, unit: null };

let mode;
let storage;
let shopping;
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  ({ shopping } = storage);
  alex = await storage.people.create({ name: "Alex" });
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
const find = (name) => screen.findByRole("button", { name });
const click = async (name) => fireEvent.click(await find(name));
const type = async (label, value) =>
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });

// Two taps before the first one is done. A tap on a button that left the
// screen does nothing.
const tapTwice = async (name) => {
  const button = await find(name);
  fireEvent.click(button);
  fireEvent.click(button);
};
// The time for a second change to be written, had there been one.
const pause = () => new Promise((resolve) => setTimeout(resolve, 150));
const expectOne = async (read) => {
  await waitFor(async () => expect(await read()).not.toHaveLength(0));
  await pause();
  expect(await read()).toHaveLength(1);
};

async function listWith(...labels) {
  const list = await shopping.lists.create("Week");
  for (const label of labels) {
    await shopping.items.add(list.id, { label, ...NO_QUANTITY });
  }
  return list;
}

describe("two taps on a button of the menus", () => {
  const weeks = async () =>
    (await storage.weeks.all()).filter((week) => week.startDate === MONDAY);

  it("prepare one week (MEN-01)", async () => {
    mount(`#/menus/${MONDAY}`);
    await tapTwice("Prepare this week");
    await expectOne(weeks);
  });

  it("copy one week (MEN-26)", async () => {
    await storage.weeks.create("2026-08-03", [alex.id]);
    mount(`#/menus/${MONDAY}`);
    await tapTwice("Copy this week");
    await expectOne(weeks);
  });

  it("make one list, then add its new items once (MEN-30, MEN-31)", async () => {
    const week = await storage.weeks.create(MONDAY, [alex.id]);
    await storage.weeks.setSlot(week.id, 1, { recipeId: "herb-omelette" });
    const { unmount } = mount(`#/menus/${MONDAY}`);
    await tapTwice("Make the shopping list");
    await expectOne(() => shopping.lists.all());
    unmount();

    const list = await shopping.lists.ofWeek(week.id);
    const eggs = async () =>
      (await shopping.items.ofList(list.id)).filter((i) => i.label === "egg");
    const [egg] = await eggs();
    await shopping.items.remove(egg.id);
    mount(`#/menus/${MONDAY}/list`);
    await tapTwice("Update the list");
    await expectOne(eggs);
  });
});

describe("two taps on a button of the shopping", () => {
  it("create one list (CRS-09)", async () => {
    mount("#/shopping");
    await click("New list");
    await type("Name of the new list", "Market");
    await tapTwice("Create the list");
    await expectOne(() => shopping.lists.all());
  });

  it("add one item to a list (CRS-06)", async () => {
    const list = await listWith();
    mount(`#/shopping/${list.id}/add`);
    await type("Write or dictate", "Leeks");
    await tapTwice("OK");
    await expectOne(() => shopping.items.ofList(list.id));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("add one item in store (CRS-33)", async () => {
    const list = await listWith("Bread");
    const store = await shopping.stores.create("Corner shop");
    mount(`#/shopping/${list.id}/store/${store.id}`);
    await click("Add an item");
    await type("Add an item", "Leeks");
    await tapTwice("Add");
    await expectOne(async () =>
      (await shopping.items.ofList(list.id)).filter((i) => i.label === "Leeks"),
    );
  });

  it("make one list of what is missing (CRS-43)", async () => {
    const list = await listWith("Salt");
    mount(`#/shopping/${list.id}/drive`);
    await click("2. Reception");
    await click("Missing or replaced: Salt");
    await click("Not found");
    await screen.findByText("Missing");
    await tapTwice("Confirm the reception");
    await expectOne(async () =>
      (await shopping.lists.all()).filter(({ id }) => id !== list.id),
    );
  });
});

describe("two taps on a button of the prices", () => {
  const records = () => shopping.prices.records();

  // Ticks the item, and types its price.
  async function price() {
    await click("Tick Eggs");
    await click("Price of Eggs");
    await type("Price shown (€)", "2,30");
    await type("Quantity bought", "1");
  }
  async function trip() {
    const list = await listWith("Eggs", "Pears");
    const store = await shopping.stores.create("Corner shop");
    mount(`#/shopping/${list.id}/store/${store.id}`);
    return list;
  }

  it("note one price (REF-12)", async () => {
    await trip();
    await price();
    await tapTwice("Save this price");
    await expectOne(records);
  });

  it("save one checkout, then one price of its receipt (C4, C6)", async () => {
    const list = await trip();
    await price();
    await click("Save this price");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await click("Finish");
    await tapTwice("Finish shopping");
    await click("Note the total paid");
    await type("Amount paid (€)", "2,90");
    await tapTwice("Check");
    await expectOne(() => shopping.checkouts.ofList(list.id));

    await click("Check the receipt");
    await type("Eggs on the receipt", "price");
    await type("Price on the receipt (€)", "2,90");
    await tapTwice("Save the check");
    // Its button stays: a second tap may also come once it is saved.
    await screen.findByText(/^Check saved/);
    await click("Save the check");
    await expectOne(async () =>
      (await records()).filter(({ origin }) => origin === "receipt"),
    );
  });
});

describe("two taps on a button of the recipes and ingredients", () => {
  it("save one recipe (REC-01)", async () => {
    mount("#/recipes/new");
    await type("Title", "Carrot soup");
    await type("Preparation (min, cooking aside)", "15");
    fireEvent.click(screen.getByLabelText("Lunch"));
    await type("Add an ingredient", "carrot");
    await click("Add carrot");
    await type("Quantity of carrot in g", "300");
    await tapTwice("Save");
    await expectOne(() => storage.recipes.all());
  });

  it("make one copy of a recipe, the second tap being late (REC-03)", async () => {
    const { id } = await storage.recipes.create(
      recipeFields({ title: "Soup" }),
    );
    mount(`#/recipes/${id}`);
    await click('Duplicate "Soup"');
    await screen.findByRole("link", { name: /^Copy made/ });
    await click('Duplicate "Soup"');
    await expectOne(async () =>
      (await storage.recipes.all()).filter((recipe) => recipe.id !== id),
    );
  });

  it("add one ingredient (CAT-03)", async () => {
    mount("#/ingredients");
    await click("Add my own ingredient");
    await type("Name", "Bun");
    await tapTwice("Save");
    await expectOne(() => storage.ingredients.all());
  });

  it("add one ingredient of an answer read (REC-13)", async () => {
    mount("#/recipes/assistant");
    const answer = {
      title: "Soup",
      servings: 2,
      meals: ["lunch"],
      prepMinutes: 15,
      cookMinutes: 20,
      restMinutes: null,
      ingredients: [{ quantity: 600, unit: "g", name: "zzzz" }],
      steps: ["Cook."],
      portable: false,
    };
    await type("Answer of the assistant", JSON.stringify(answer));
    await click("Read the answer");
    await tapTwice(/zzzz/);
    await expectOne(() => storage.ingredients.all());
  });

  it("add one replacement (SUB-04)", async () => {
    mount("#/ingredients/carrot");
    await click("Add a replacement");
    await type("Replaced by", "onion");
    await type("Grams of replacement for 100 g replaced", "50");
    await tapTwice("Save");
    await expectOne(() => storage.substitutions.all());
  });
});

describe("two taps on a button of the journal and the household", () => {
  it("save one entry (JRN-01)", async () => {
    mount("#/journal/new");
    const gas = await screen.findByRole("group", { name: "Gas" });
    fireEvent.click(within(gas).getByLabelText("5"));
    await tapTwice("Save");
    await expectOne(() => storage.journal.all());
  });

  it("add one symptom (JRN-03)", async () => {
    mount("#/journal/new");
    await click("Symptoms of Alex");
    await type("New symptom", "Nausea");
    await tapTwice("Add");
    await expectOne(async () => (await storage.people.get(alex.id)).symptoms);
  });

  it("add one person, without asking for another name (FOY-01)", async () => {
    mount("#/household");
    fireEvent.click(await screen.findByText("Add a person"));
    await type("Name or nickname", "Lou");
    await tapTwice("Add to the household");
    await expectOne(async () =>
      (await storage.people.all()).filter(({ id }) => id !== alex.id),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("rename a person once and for all (FOY-01)", async () => {
    mount("#/household");
    await click("Edit Alex");
    // The first field is the one of Alex, the second adds someone else.
    const [name] = screen.getAllByLabelText("Name or nickname");
    fireEvent.change(name, { target: { value: "Alexis" } });
    await tapTwice("Rename");
    await pause();
    expect(await storage.people.get(alex.id)).toMatchObject({ name: "Alexis" });
  });
});
