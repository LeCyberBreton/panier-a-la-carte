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
const openPicker = async () => {
  fireEvent.click(await screen.findByText("More choices"));
  fireEvent.click(
    await screen.findByRole("button", { name: "Choose another dish" }),
  );
  const search = screen.getByRole("searchbox", { name: "Search a recipe" });
  return (text) => fireEvent.change(search, { target: { value: text } });
};

describe("a recipe chosen by hand (2.2)", () => {
  it("is refused for an allergy of a guest", async () => {
    await storage.people.setCriteria(alex.id, { allergens: ["milk"] });
    mount("#/menus/2026-12-07/5");
    (await openPicker())("parmesan risotto");
    const button = await screen.findByRole("button", {
      name: "Choose: Red kuri squash, spinach and parmesan risotto",
    });
    expect(button).toBeDisabled();
    expect(screen.getAllByText("Allergy of Alex (Milk)")[0]).toBeVisible();
  });

  it("asks to confirm a trigger, then is locked and pointed out", async () => {
    await storage.people.setCriteria(alex.id, { triggers: ["carrot"] });
    mount("#/menus/2026-12-07/5");
    (await openPicker())("squash and carrot");
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Choose: Red kuri squash and carrot soup",
      }),
    );
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveTextContent("Trigger of Alex (carrot)");
    fireEvent.click(screen.getByRole("button", { name: "Choose anyway" }));
    await waitFor(async () =>
      expect((await week()).slots[5]).toMatchObject({
        recipeId: "squash-carrot-soup",
        state: "locked",
      }),
    );
    expect(await screen.findByText("To check for this meal:")).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Back to the week" }));
    expect(await screen.findByText("Check for: Alex")).toBeVisible();
  });
});
