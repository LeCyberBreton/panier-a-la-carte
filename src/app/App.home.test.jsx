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

import { today } from "../domain/menus/today.js";
import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// A Monday: the days of the week tested are still to come.
vi.mock("../domain/menus/today.js", () => ({
  today: vi.fn(() => "2026-12-07"),
}));

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

const DINNER = 3;
let mode;
let storage;
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
});

afterEach(() => {
  today.mockReturnValue("2026-12-07");
  return Dexie.delete(`pac-${mode}`);
});

const mount = (hash = "") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const link = (name) => screen.findByRole("link", { name });
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));

// A week whose Monday dinner is an omelette.
async function planWeek(monday = "2026-12-07") {
  const week = await storage.weeks.create(monday, [alex.id]);
  await storage.weeks.setSlot(week.id, DINNER, { recipeId: "herb-omelette" });
  return week;
}

async function listOf(week, ...labels) {
  const list = await storage.shopping.lists.create("The week", week.id);
  for (const label of labels) {
    await storage.shopping.items.add(list.id, { label, fromWeek: true });
  }
  return list;
}

// The step that is next, the only one with a button.
const next = async () => {
  const steps = await screen.findAllByRole("listitem");
  return within(steps.find((step) => step.hasAttribute("aria-current")));
};

describe("the home page (A13)", () => {
  it("opens first, and asks for the menus", async () => {
    mount();
    expect(
      await screen.findByRole("heading", { level: 1, name: "This week" }),
    ).toBeVisible();
    expect(screen.getByText(/December 7 . 13/)).toBeVisible();
    expect(await link("Choose my menus")).toHaveAttribute(
      "href",
      "#/menus/2026-12-07",
    );
    expect((await next()).getByText("Menus")).toBeVisible();
    expect(screen.queryByText("Tonight")).toBeNull();
  });

  it("then makes the list in one tap, and shows tonight's dinner", async () => {
    const week = await planWeek();
    mount();
    expect(await screen.findByText("1 meal chosen")).toBeVisible();
    expect((await next()).getByText("List")).toBeVisible();
    expect(screen.getByText("After the list")).toBeVisible();
    expect(await link(/^Tonight/)).toHaveAttribute(
      "href",
      "#/recipes/herb-omelette/for/1",
    );
    await click("Make the shopping list");
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/shopping\//));
    expect(await storage.shopping.lists.ofWeek(week.id)).not.toBeNull();
  });

  it("opens tonight's recipe for those who eat, leftovers included", async () => {
    const kim = await storage.people.create({ name: "Kim", ageBand: "child" });
    const week = await storage.weeks.create("2026-12-07", [alex.id, kim.id]);
    await storage.weeks.setSlot(week.id, DINNER, { recipeId: "herb-omelette" });
    await storage.weeks.setSlot(week.id, DINNER + 2, {
      state: "leftovers",
      leftovers: { from: DINNER },
    });
    mount();
    const address = "#/recipes/herb-omelette/for/2/3.2/2";
    expect(await link(/^Tonight/)).toHaveAttribute("href", address);
    window.location.hash = address;
    expect(await screen.findByText("2 people")).toBeVisible();
    expect(
      screen.getByText("For 2 meals: the leftovers are counted."),
    ).toBeVisible();
    expect(await link("Cook")).toHaveAttribute(
      "href",
      "#/recipes/herb-omelette/cook/2/3.2/2",
    );
  });

  it("then leads to the store, even when the list was changed", async () => {
    const list = await listOf(await planWeek(), "Bread", "Milk");
    mount();
    expect(await screen.findByText("2 items")).toBeVisible();
    expect(
      (await next()).getByRole("link", { name: "Start shopping" }),
    ).toHaveAttribute("href", `#/shopping/${list.id}/store`);
    expect(await link("Update the list")).toHaveAttribute(
      "href",
      "#/menus/2026-12-07/list",
    );
  });

  it("says when the dishes chosen need nothing more", async () => {
    await planWeek();
    today.mockReturnValue("2026-12-13");
    mount();
    expect(await screen.findByText("Nothing to buy")).toBeVisible();
    expect(await link("The week after")).toHaveAttribute(
      "href",
      "#/menus/2026-12-14",
    );
  });

  it("looks at the week after once its menus have begun", async () => {
    await planWeek();
    await planWeek("2026-12-14");
    mount();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Next week" }),
    ).toBeVisible();
    // Tonight stays today's.
    expect(await link(/^Tonight/)).toBeVisible();
  });
});

describe("the end of the shopping, on the home page (CRS-52)", () => {
  it("says it is done, can undo it, and still says it later", async () => {
    const list = await listOf(await planWeek(), "Bread");
    const { unmount } = mount(`#/shopping/${list.id}/store`);
    await click("Tick Bread");
    await click("I have paid");
    expect(await screen.findByText("Shopping done!")).toBeVisible();
    expect(window.location.hash).toBe("#/home");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Start shopping" })).toBeNull(),
    );
    await click("Undo");
    expect(await link("Start shopping")).toBeVisible();
    expect(screen.queryByText("Shopping done!")).toBeNull();
    await storage.shopping.lists.close(list.id);
    unmount();

    mount("#/home");
    expect(await screen.findByText("Shopping done!")).toBeVisible();
    expect(screen.getByText("1 item")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(await link("The week after")).toBeVisible();
  });
});

describe("a list without menus, from the home page (P12)", () => {
  it("opens in one tap, then waits on the home page", async () => {
    mount();
    await click("Make a list without menus");
    await screen.findByLabelText("Write or dictate");
    const [list] = await storage.shopping.lists.all();
    expect(window.location.hash).toBe(`#/shopping/${list.id}/add`);
    await storage.shopping.items.add(list.id, { label: "Milk" });
    window.location.hash = "#/home";
    expect(await link(/^My list/)).toHaveAttribute(
      "href",
      `#/shopping/${list.id}`,
    );
    expect(await screen.findByText("1 item left to get")).toBeVisible();
  });
});

describe("the tour of the home page (2.10)", () => {
  it("starts from Help", async () => {
    mount();
    await click(/^Help, guided tour: the home page/);
    expect(
      await screen.findByRole("heading", { name: "Your week in three steps" }),
    ).toBeVisible();
    await click("Next");
    await click("Next");
    await click("Finish");
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
  });
});
