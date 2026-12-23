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
const writeText = vi.fn(() => Promise.resolve());

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
});

afterEach(async () => {
  delete navigator.clipboard;
  writeText.mockClear();
  await Dexie.delete(`pac-${mode}`);
});

const mount = () => {
  window.location.hash = "#/recipes/assistant";
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const ANSWER = {
  title: "Carrot soup",
  servings: 2,
  meals: ["lunch"],
  prepMinutes: 15,
  cookMinutes: 20,
  restMinutes: null,
  ingredients: [{ quantity: 600, unit: "g", name: "carrots" }],
  steps: ["Cook the carrots."],
  portable: false,
  verdict: "Low FODMAP, safe for everyone",
};
const answer = (text) => {
  fireEvent.change(screen.getByLabelText("Answer of the assistant"), {
    target: { value: text },
  });
  fireEvent.click(screen.getByRole("button", { name: "Read the answer" }));
};

describe("a recipe from an AI assistant (REC-20 to REC-25)", () => {
  it("prepares the request, shows it and copies it", async () => {
    mount();
    expect(
      await screen.findByText(
        "Choose at least one meal to prepare the request.",
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByLabelText("Dinner"));
    fireEvent.change(screen.getByLabelText("Add an ingredient"), {
      target: { value: "onion" },
    });
    fireEvent.click(await screen.findByRole("button", { name: "Add onion" }));
    const request = screen.getByLabelText("Request to copy");
    expect(request.value).toContain("Write one original recipe for: dinner.");
    expect(request.value).toContain("Never use these ingredients: onion.");
    expect(
      screen.getByText(/will be sent to the service you choose/),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Copy the request" }));
    expect(await screen.findByText("Request copied.")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(request.value);
  });

  it("refuses a malformed answer, with a reason, keeping its text", async () => {
    mount();
    await screen.findByLabelText("Answer of the assistant");
    answer("Sorry, I cannot.");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No JSON object in the answer.",
    );
    answer(JSON.stringify({ ...ANSWER, prepMinutes: "soon" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The “prepMinutes” field of the answer is missing or not valid.",
    );
    expect(screen.getByLabelText("Answer of the assistant").value).toContain(
      "soon",
    );
  });

  it("turns an answer into a recipe to try, then validated", async () => {
    mount();
    await screen.findByLabelText("Answer of the assistant");
    // The answer is matched with the ingredients: they must be read first.
    fireEvent.change(screen.getByLabelText("Add an ingredient"), {
      target: { value: "carrot" },
    });
    await screen.findByRole("button", { name: "Add carrot" });
    answer(`\`\`\`json\n${JSON.stringify(ANSWER)}\n\`\`\``);
    expect(await screen.findByText("carrot · 600 g")).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", { name: "Go on to the recipe" }),
    );
    expect(await screen.findByLabelText("Title")).toHaveValue("Carrot soup");
    expect(screen.getByLabelText("Lunch")).toBeChecked();
    expect(screen.getByLabelText("Source")).toHaveValue("assistant");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText(/Recipe from an assistant, to try/),
    ).toBeVisible();
    const [recipe] = await storage.recipes.all();
    expect(recipe).toMatchObject({ state: "toTry", source: "assistant" });
    expect(JSON.stringify(recipe)).not.toContain("FODMAP ↓");
    fireEvent.click(
      screen.getByRole("button", { name: "Validate the recipe" }),
    );
    await waitFor(async () =>
      expect((await storage.recipes.get(recipe.id)).state).toBe("active"),
    );
  });
});
