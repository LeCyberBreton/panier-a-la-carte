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
let alex;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  alex = await storage.people.create({ name: "Alex" });
  await storage.weeks.create("2026-12-07", [alex.id]);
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
const week = () => storage.weeks.forMonday("2026-12-07");

describe("leftovers (MEN-24)", () => {
  it("are proposed by the generation, as many as wanted", async () => {
    mount("#/menus/2026-12-07");
    fireEvent.click(
      await screen.findByRole("button", { name: "More actions" }),
    );
    fireEvent.change(
      await screen.findByLabelText("Meals of leftovers proposed a week"),
      { target: { value: "2" } },
    );
    await waitFor(async () => expect((await week()).leftoversWanted).toBe(2));
    // The screen must have read the change before it proposes meals.
    await waitFor(() =>
      expect(
        screen.getByLabelText("Meals of leftovers proposed a week"),
      ).toHaveValue("2"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    const button = screen.getByRole("button", {
      name: "Pick the missing meals",
    });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    await waitFor(async () =>
      expect(
        (await week()).slots.filter((slot) => slot.leftovers),
      ).toHaveLength(2),
    );
    expect(await screen.findAllByText(/^Leftovers: /)).toHaveLength(2);
  });

  it("are chosen by hand on a meal, and stopped", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 3, {
      recipeId: "herb-omelette",
      state: "proposed",
    });
    mount("#/menus/2026-12-07/5");
    fireEvent.change(
      await screen.findByLabelText("Serve the leftovers of a meal"),
      { target: { value: "3" } },
    );
    await waitFor(async () =>
      expect((await week()).slots[5].leftovers).toEqual({
        from: 3,
        proposed: false,
      }),
    );
    expect(
      await screen.findByText("Leftovers: Dinner on Monday, December 7"),
    ).toBeVisible();
    expect(
      await screen.findByRole("heading", { name: /omelette/i }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Recipe" })).toHaveAttribute(
      "href",
      "#/recipes/herb-omelette",
    );
    fireEvent.click(screen.getByRole("button", { name: "Take out" }));
    await waitFor(async () =>
      expect((await week()).slots[5]).toMatchObject({
        leftovers: null,
        state: "toFill",
      }),
    );
  });

  it("show on the meal cooked for them", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 5, {
      leftovers: { from: 3, proposed: false },
      state: "leftovers",
    });
    mount("#/menus/2026-12-07/3");
    expect(
      await screen.findByText("To cook also for: Lunch on Tuesday, December 8"),
    ).toBeVisible();
  });
});
