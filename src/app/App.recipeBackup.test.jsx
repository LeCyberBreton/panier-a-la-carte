import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { buildRecipeBackup } from "../domain/backup/recipeBackupFile.js";
import { recipeFields } from "../domain/recipes/fixtures.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// The recipes of the project are left out, to look at the user's alone.
vi.mock("../data/catalogue/catalogue.js", async (importOriginal) => {
  const { catalogue } = await importOriginal();
  return { catalogue: { ...catalogue, recipes: [] } };
});

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;
let downloads;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  downloads = [];
  URL.createObjectURL = vi.fn((blob) => blob);
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
    function () {
      downloads.push({ name: this.download, blob: this.href });
    },
  );
});

afterEach(async () => {
  vi.restoreAllMocks();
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
const time = "2026-12-01T10:00:00.000Z";
const recipe = (id, changes = {}) => ({
  id,
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...recipeFields({
    lines: [
      { ingredientId: "carrot", quantity: 1, unit: "g", optional: false },
    ],
    mainIngredientId: "carrot",
    ...changes,
  }),
});
// The fields of a recipe made of a catalogue ingredient.
const stored = () =>
  recipeFields({
    lines: [
      { ingredientId: "carrot", quantity: 1, unit: "g", optional: false },
    ],
    mainIngredientId: "carrot",
  });
const fileOf = (recipes) =>
  new File(
    [JSON.stringify(buildRecipeBackup({ recipe: recipes }, time))],
    "recipes-backup-2026-12-01.json.txt",
    { type: "text/plain" },
  );
// The test environment has no Blob.text().
const readBlob = (blob) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(blob);
  });
const choose = (file) =>
  fireEvent.change(screen.getByLabelText("Choose a backup file"), {
    target: { files: [file] },
  });

describe("the backup of the recipes (3.9)", () => {
  it("reminds to save recipes never saved, and saves them in one gesture", async () => {
    await storage.recipes.create(stored());
    mount("#/recipes");
    fireEvent.click(await screen.findByRole("link", { name: "Save now" }));
    expect(
      await screen.findByText("No backup of the recipes yet."),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Save the recipes" }));
    expect(
      await screen.findByText(/downloaded\. Add it to your Drive/),
    ).toBeVisible();
    expect(downloads[0].name).toMatch(
      /^recipes-backup-\d{4}-\d\d-\d\d\.json\.txt$/,
    );
    const saved = JSON.parse(
      await readBlob(URL.createObjectURL.mock.calls[0][0]),
    );
    expect(saved).toMatchObject({ type: "recipes" });
    expect(saved.tables.recipe).toHaveLength(1);
    expect(
      await screen.findByText(/Last backup of the recipes:/),
    ).toBeVisible();
    expect((await storage.settings.getRecipeBackup()).lastAt).not.toBeNull();
  });

  it("turns the weekly reminder off", async () => {
    await storage.recipes.create(stored());
    mount("#/recipes/backup");
    const reminder = await screen.findByLabelText(
      "Remind me each week to save the recipes",
    );
    await waitFor(() => expect(reminder).toBeChecked());
    fireEvent.click(reminder);
    await waitFor(async () =>
      expect((await storage.settings.getRecipeBackup()).reminder).toBe(false),
    );
  });

  it("restores a file, then finds nothing to add the second time (SAV-13)", async () => {
    mount("#/recipes/backup");
    await screen.findByText("No backup of the recipes yet.");
    choose(fileOf([recipe("r1"), recipe("r2", { state: "suspended" })]));
    expect(await screen.findByText("2 items added")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Restore" }));
    expect(await screen.findByText("Backup restored.")).toBeVisible();
    expect(await storage.recipes.get("r2")).toMatchObject({
      state: "suspended",
    });
    choose(fileOf([recipe("r1"), recipe("r2", { state: "suspended" })]));
    expect(await screen.findByText(/Nothing to change/)).toBeVisible();
  });

  it("asks for a confirmation before replacing every recipe (SAV-12)", async () => {
    await storage.recipes.create(stored());
    mount("#/recipes/backup");
    await screen.findByText("No backup of the recipes yet.");
    choose(fileOf([recipe("r9")]));
    fireEvent.click(await screen.findByLabelText(/Replace all my recipes/));
    const restore = screen.getByRole("button", { name: "Restore" });
    expect(restore).toBeDisabled();
    fireEvent.click(
      screen.getByLabelText(
        "I understand that my current recipes will be replaced.",
      ),
    );
    fireEvent.click(restore);
    await screen.findByText("Backup restored.");
    expect((await storage.recipes.all()).map((r) => r.id)).toEqual(["r9"]);
  });

  it("refuses a damaged file without changing anything", async () => {
    mount("#/recipes/backup");
    await screen.findByText("No backup of the recipes yet.");
    choose(new File(["{ broken"], "recipes.json.txt", { type: "text/plain" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No data was changed.",
    );
    expect(await storage.recipes.all()).toEqual([]);
  });
});
