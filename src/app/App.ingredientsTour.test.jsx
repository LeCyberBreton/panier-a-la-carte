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

const mount = (hash = "#/ingredients", language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const button = (name) => screen.getByRole("button", { name });
const main = () => document.querySelector("main");

describe("the tour of the ingredient catalogue (VIS)", () => {
  it("is marked until it is seen, and offers nothing in the page (VIS-10, ALG-01)", async () => {
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Help, guided tour: the ingredient catalogue, new",
      }),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(async () =>
      expect(await storage.tours.get("ingredients")).toMatchObject({
        state: "seen",
        version: 3,
      }),
    );
    unmount();
    mount();
    await screen.findByRole("button", {
      name: "Help, guided tour: the ingredient catalogue",
    });
  });

  it("shows six steps, freezes the screen and changes no data (VIS-04, VIS-06)", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    expect(main()).toHaveAttribute("inert");
    expect(screen.getByText("Step 1 of 6")).toBeVisible();
    expect(
      document.querySelector('[data-tour="ingredients-search"]'),
    ).toHaveAttribute("data-tour-active", "true");
    for (let step = 2; step <= 6; step += 1) {
      fireEvent.click(button("Next"));
      expect(screen.getByText(`Step ${step} of 6`)).toBeVisible();
    }
    expect(screen.getByText("A help, not an opinion")).toBeVisible();
    fireEvent.click(button("Finish"));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(main()).not.toHaveAttribute("inert");
    expect(await storage.ingredients.all()).toEqual([]);
    expect(await storage.substitutions.all()).toEqual([]);
  });

  it("points at every control of the screen it explains", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    for (const target of ["ingredients-list", null, "ingredients-add"]) {
      fireEvent.click(button("Next"));
      if (target) {
        // The list only shows once the ingredients are read.
        await waitFor(() =>
          expect(
            document.querySelector(`[data-tour="${target}"]`),
          ).not.toBeNull(),
        );
      }
    }
    fireEvent.click(button("Next"));
    expect(
      document.querySelector('[data-tour="ingredients-trial"]'),
    ).toHaveAttribute("data-tour-active", "true");
  });

  it("ends by itself when the person leaves the screen", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    window.location.hash = "#/shopping";
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(main()).not.toHaveAttribute("inert");
  });

  it("is in French too, and is not run on the sheet of an ingredient", async () => {
    mount("#/ingredients", "fr");
    expect(
      await screen.findByRole("button", {
        name: "Aide, visite guidée\u00a0: le catalogue des ingrédients",
      }),
    ).toBeVisible();
    window.location.hash = "#/ingredients/carrot";
    await screen.findByRole("heading", { name: "carotte" });
    expect(screen.queryByRole("button", { name: /Visite guidée/ })).toBeNull();
  });
});

describe("the notice on the values (SAN-04, CAT-06)", () => {
  const notice = /Values not validated by a health professional/;

  it.each([
    ["the catalogue", "#/ingredients"],
    ["the sheet of an ingredient", "#/ingredients/carrot"],
    ["the about section", "#/household/about"],
  ])("is shown on %s", async (_, hash) => {
    mount(hash);
    expect(await screen.findByText(notice)).toBeVisible();
  });
});

// The sources are a section of level 2: it opens on request (LIS-01).
const openSources = async () =>
  fireEvent.click(await screen.findByText("Sources of the data"));

describe("the sources in the about section (LIC-07)", () => {
  it("names Ciqual, its licence and its link", async () => {
    mount("#/household/about");
    await openSources();
    expect(
      await screen.findByText(
        /Ciqual French food composition table \(Anses, 2020\), licence CC BY 4\.0/,
      ),
    ).toBeVisible();
    expect(screen.getByText(/zenodo\.4770202/)).toBeVisible();
  });

  it("explains how the limits are estimated and which content is kept", async () => {
    mount("#/household/about");
    await openSources();
    expect(
      await screen.findByText(
        /cutoff of Varney and colleagues.*same state.*the highest is kept/,
      ),
    ).toBeVisible();
  });

  it("names the study of the fructan values, its licence and its link", async () => {
    mount("#/household/about");
    await openSources();
    expect(
      await screen.findByText(
        /Ferjančič and colleagues.*licence CC BY 4\.0.*does not say which foods/,
      ),
    ).toBeVisible();
    expect(screen.getByText(/fnut\.2024\.1446771/)).toBeVisible();
  });

  it("credits the Australian table and says it does not endorse the app", async () => {
    mount("#/household/about");
    await openSources();
    expect(
      await screen.findByText(
        /Australian Food Composition Database.*licence CC BY 4\.0.*does not endorse/,
      ),
    ).toBeVisible();
  });
});
