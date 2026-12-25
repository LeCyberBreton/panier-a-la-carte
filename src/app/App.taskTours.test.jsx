import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
import { MAX_STEPS } from "../domain/tour/tourFlow.js";
import { FRIDGE_TOUR } from "../features/fridge/fridgeTour.js";
import { COOKING_TOUR } from "../features/recipes/cooking/cookingTour.js";
import { RECEIVE_TOUR } from "../features/sharing/receive/receiveTour.js";
import { createI18n } from "../i18n/createI18n.js";
import english from "../i18n/en/common.json";
import french from "../i18n/fr/common.json";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));
vi.mock("../features/sharing/codes/readCode.js", () => ({
  createReader: () => () => null,
}));

let mode;
let storage;
let recipe;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  recipe = await storage.recipes.create(
    recipeFields({
      title: "Leaf soup",
      steps: "1. Boil for 30 minutes.\n2. Serve.",
      language: "en",
    }),
  );
});

afterEach(async () => {
  Reflect.deleteProperty(navigator, "mediaDevices");
  vi.restoreAllMocks();
  sessionStorage.clear();
  await Dexie.delete(`pac-${mode}`);
});

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const click = async (name) =>
  fireEvent.click(await screen.findByRole("button", { name }));
const main = () => document.querySelector("main");
const marked = (name) =>
  expect(document.querySelector(`[data-tour="${name}"]`)).toHaveAttribute(
    "data-tour-active",
    "true",
  );
const TOURS = [
  ["fridge", FRIDGE_TOUR, () => "#/fridge"],
  ["receive", RECEIVE_TOUR, () => "#/receive"],
  ["cooking", COOKING_TOUR, () => `#/recipes/${recipe.id}/cook`],
];

describe.each(TOURS)("the tour of %s", (key, tour, address) => {
  const help = new RegExp(`^Help, guided tour: ${english.tours[key].name}`);

  it.each([
    ["French", french],
    ["English", english],
  ])("has every text in %s, short enough to read (VIS-07)", (_, texts) => {
    expect(tour.steps.length).toBeLessThanOrEqual(MAX_STEPS);
    expect(texts.tours[key].name).toBeTruthy();
    tour.steps.forEach((_step, index) => {
      const written = texts.tours[key][`step${index + 1}`];
      expect(written.title).toBeTruthy();
      expect(written.body.length).toBeLessThan(260);
    });
  });

  it("starts from Help, and gives the screen back at the end", async () => {
    mount(address());
    await click(help);
    expect(main()).toHaveAttribute("inert");
    for (const index of tour.steps.keys()) {
      const { title } = english.tours[key][`step${index + 1}`];
      expect(await screen.findByRole("dialog", { name: title })).toBeVisible();
      const last = index === tour.steps.length - 1;
      await click(last ? "Finish" : "Next");
    }
    expect(main()).not.toHaveAttribute("inert");
    expect(await storage.tours.get(tour.id)).toMatchObject({ state: "seen" });
  });

  it("ends when the screen is left", async () => {
    mount(address());
    await click(help);
    window.location.hash = "#/household";
    await waitFor(() => expect(main()).not.toHaveAttribute("inert"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Help where a tour could get in the way", () => {
  it("closes the camera, which hides the page, then starts", async () => {
    const track = { stop: vi.fn() };
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [track] }),
      },
      configurable: true,
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    mount("#/receive");
    await screen.findByRole("dialog", { name: "Aim at the code" });
    await waitFor(() =>
      expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled(),
    );
    await click("Help");
    expect(document.querySelector("video")).toBeNull();
    await waitFor(() => expect(track.stop).toHaveBeenCalled());
    marked("receive-scan");
  });

  it("is not offered once the cooking has started", async () => {
    mount(`#/recipes/${recipe.id}/cook`);
    await click("Start");
    await screen.findByText("Step 1 of 2");
    expect(screen.queryByRole("button", { name: /^Help/ })).toBeNull();
  });

  it("is not offered on the dishes, only on the foods", async () => {
    mount("#/fridge/ideas");
    await screen.findByRole("heading", { level: 1, name: "Dish ideas" });
    expect(screen.queryByRole("button", { name: /^Help/ })).toBeNull();
  });
});
