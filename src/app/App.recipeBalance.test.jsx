import { render, screen, within } from "@testing-library/react";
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

describe("the balance of the week on a recipe (R11)", () => {
  it("says what a serving brings and what to have with it", async () => {
    mount("#/recipes/cod-potatoes-green-beans");
    expect(
      await screen.findByText(
        "A serving brings: vegetables (2 portions), fish (1 portion).",
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        /Have it in the same week with recipes that bring: .*oily fish/,
      ),
    ).toBeVisible();
    const section = screen.getByRole("region", {
      name: "Balance of the week",
    });
    // A recipe of the project is offered for the oily fish.
    expect(within(section).getAllByRole("link").length).toBeGreaterThan(0);
    expect(within(section).getAllByText(/oily fish/).length).toBe(2);
    expect(screen.getByText(/It is no medical opinion/)).toBeVisible();
  });

  it("gives the meat of a serving against its weekly limit", async () => {
    mount("#/recipes/roast-pork-vegetables", "fr");
    expect(
      await screen.findByText(
        "Viande hors volaille : 200 g par portion ; repère : 500 g par semaine au plus.",
      ),
    ).toBeVisible();
  });
});
