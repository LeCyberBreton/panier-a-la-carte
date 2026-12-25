import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

const STEPS = "1. Boil the rice for 30 minutes.\n2. Fry 5 minutes.\n3. Serve.";
const MINUTE = 60_000;

let mode;
let storage;
let recipe;
let clock;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  recipe = await storage.recipes.create(
    recipeFields({ title: "Leaf soup", steps: STEPS, language: "en" }),
  );
  clock = vi.spyOn(Date, "now");
  clock.mockReturnValue(5_000_000);
});

afterEach(async () => {
  clock.mockRestore();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  await Dexie.delete(`pac-${mode}`);
});

const mount = (hash = `#/recipes/${recipe.id}/cook`) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const button = (name) => screen.getByRole("button", { name });
const click = (name) => fireEvent.click(button(name));
const start = async () =>
  fireEvent.click(await screen.findByRole("button", { name: "Start" }));
// The clock moves on, and the page looks at it.
const wait = (milliseconds) =>
  act(async () => {
    clock.mockReturnValue(Date.now() + milliseconds);
    document.dispatchEvent(new Event("visibilitychange"));
  });

// A phone with these voices; the list of what it was asked to read.
function giveVoice(voices) {
  const spoken = [];
  const words = [];
  class Utterance {
    constructor(text) {
      this.text = text;
    }
  }
  vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => voices,
    cancel: vi.fn(),
    speak: (utterance) => {
      spoken.push(utterance.text);
      words.push(utterance);
    },
  });
  return { spoken, words };
}
const OFFLINE = { lang: "en_GB", localService: true, voiceURI: "device" };

describe("cooking a recipe", () => {
  it("starts from its sheet, for the people chosen", async () => {
    mount(`#/recipes/${recipe.id}`);
    fireEvent.click(
      await screen.findByRole("button", { name: "One person less" }),
    );
    const link = screen.getByRole("link", { name: "Cook" });
    expect(link).toHaveAttribute("href", `#/recipes/${recipe.id}/cook/3`);
    act(() => {
      window.location.hash = link.getAttribute("href");
    });
    expect(await screen.findByText("For 3 people")).toBeVisible();
    const list = screen.getByRole("list", { name: "Ingredients" });
    expect(within(list).getAllByRole("checkbox")[0]).not.toBeChecked();
    expect(within(list).getByText("225 g")).toBeVisible();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("comes back to the sheet for the same people", async () => {
    mount(`#/recipes/${recipe.id}/cook/2/1.6`);
    expect(await screen.findByText("For 2 people")).toBeVisible();
    // Written for 4: 300 g becomes 120 g for one adult and one child.
    expect(screen.getByText("120 g")).toBeVisible();
    click("Close the cooking mode");
    expect(window.location.hash).toBe(`#/recipes/${recipe.id}/for/2/1.6`);
    expect(await screen.findByText("2 people")).toBeVisible();
    fireEvent.click(button("One person more"));
    expect(screen.getByText("180 g")).toBeVisible();
  });

  it("shows one step at a time, then the end", async () => {
    mount();
    await start();
    expect(screen.getByText("Step 1 of 3")).toBeVisible();
    expect(screen.getByText("30 minutes")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Previous step" })).toBeNull();
    click("Next step");
    expect(screen.getByText("Step 2 of 3")).toBeVisible();
    click("Previous step");
    expect(screen.getByText("Step 1 of 3")).toBeVisible();
    click("Next step");
    click("Next step");
    click("It is ready");
    expect(
      screen.getByRole("heading", { name: "Enjoy your meal!" }),
    ).toBeVisible();
    click("Finish");
    expect(window.location.hash).toBe(`#/recipes/${recipe.id}`);
  });

  it("shows the ingredients again beside a step", async () => {
    mount();
    await start();
    click("Ingredients");
    expect(
      within(screen.getByRole("dialog")).getByText("300 g"),
    ).toBeInTheDocument();
  });

  it("offers nothing to cook without steps, and says so", async () => {
    await storage.recipes.update(recipe.id, { ...recipe, steps: null });
    const { unmount } = mount(`#/recipes/${recipe.id}`);
    await screen.findByRole("button", { name: "Add to the menu" });
    expect(screen.queryByRole("link", { name: "Cook" })).toBeNull();
    unmount();
    mount();
    expect(
      await screen.findByText("This recipe has no steps to follow."),
    ).toBeVisible();
  });
});

describe("the timers of a recipe", () => {
  it("go on during the next steps, and ring on the whole screen", async () => {
    mount();
    await start();
    click("Start 30 minutes");
    expect(screen.getByRole("timer")).toHaveTextContent("30:00");
    click("Next step");
    click("Start 5 minutes");
    await wait(4 * MINUTE);
    expect(screen.getByRole("timer")).toHaveTextContent("1:00");
    expect(button("Timer, step 1 26:00")).toBeVisible();
    await wait(MINUTE);
    expect(screen.getByRole("alert")).toHaveTextContent("Time is up!");
    expect(screen.getByText("Step 2: Fry 5 minutes.")).toBeVisible();
    click("Stop the ringing");
    expect(screen.getByText("Step 2 of 3")).toBeVisible();
    expect(button("Start 5 minutes")).toBeVisible();
    click("Timer, step 1 25:00");
    expect(screen.getByText("Step 1 of 3")).toBeVisible();
  });

  it("take more time, and stop", async () => {
    mount();
    await start();
    click("Start 30 minutes");
    click("1 minute");
    expect(screen.getByRole("timer")).toHaveTextContent("31:00");
    await wait(31 * MINUTE);
    click("2 more minutes");
    expect(screen.getByRole("timer")).toHaveTextContent("2:00");
    click("Stop");
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("say since when they are over, after the phone slept", async () => {
    const { unmount } = mount();
    await start();
    click("Start 30 minutes");
    unmount();
    clock.mockReturnValue(Date.now() + 33 * MINUTE);
    mount();
    expect(await screen.findByText("Over for 3 minutes")).toBeVisible();
    click("Stop the ringing");
    expect(screen.getByText("Step 1 of 3")).toBeVisible();
  });

  it("are asked about before leaving", async () => {
    mount();
    await start();
    click("Start 30 minutes");
    click("Close the cooking mode");
    expect(screen.getByText("It will not ring if you close.")).toBeVisible();
    click("Keep cooking");
    expect(screen.queryByRole("dialog")).toBeNull();
    click("Close the cooking mode");
    click("Close anyway");
    expect(window.location.hash).toBe(`#/recipes/${recipe.id}`);
  });
});

describe("the voice", () => {
  it("is offered only when the device has one that works offline", async () => {
    giveVoice([{ ...OFFLINE, localService: false }]);
    mount();
    await start();
    expect(screen.queryByRole("button", { name: "Listen" })).toBeNull();
    // Neither voice nor screen lock here: a menu would be empty.
    expect(screen.queryByRole("button", { name: "Cooking mode" })).toBeNull();
  });

  it("is not offered for another language", async () => {
    giveVoice([{ ...OFFLINE, lang: "fr-FR" }]);
    mount();
    await start();
    expect(screen.queryByRole("button", { name: "Listen" })).toBeNull();
  });

  it("reads the step, and stops", async () => {
    const { spoken, words } = giveVoice([OFFLINE]);
    mount();
    await start();
    click("Listen");
    expect(spoken).toEqual(["Boil the rice for 30 minutes."]);
    act(() => words[0].onend());
    click("Listen");
    click("Stop reading");
    expect(button("Listen")).toBeVisible();
  });

  it("reads each step once chosen, and remembers it", async () => {
    const { spoken } = giveVoice([OFFLINE]);
    mount();
    await start();
    click("Cooking mode");
    fireEvent.click(screen.getByRole("switch", { name: /Read each step/ }));
    click("Close");
    click("Next step");
    expect(spoken).toEqual(["Boil the rice for 30 minutes.", "Fry 5 minutes."]);
    await vi.waitFor(async () =>
      expect(await storage.settings.getCooking()).toEqual({
        awake: true,
        aloud: true,
      }),
    );
  });
});

describe("the screen", () => {
  afterEach(() => delete navigator.wakeLock);

  it("stays on, unless it was chosen otherwise", async () => {
    const request = vi.fn(async () => ({ release: vi.fn() }));
    navigator.wakeLock = { request };
    const { unmount } = mount();
    await start();
    expect(request).toHaveBeenCalledWith("screen");
    click("Cooking mode");
    fireEvent.click(screen.getByRole("switch", { name: /Keep the screen on/ }));
    await vi.waitFor(async () =>
      expect((await storage.settings.getCooking()).awake).toBe(false),
    );
    unmount();
    request.mockClear();
    mount();
    await screen.findByText("Step 1 of 3");
    expect(request).not.toHaveBeenCalled();
  });
});
