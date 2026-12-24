import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createDatabase } from "../data/db/createDatabase.js";
import { randomId } from "../data/records.js";
import { createBackupRepository } from "../data/repositories/backupRepository.js";
import { createSettingsRepository } from "../data/repositories/settingsRepository.js";
import { createTourRepository } from "../data/repositories/tourRepository.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let database;
let repositories;

async function open() {
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  repositories = {
    settings: createSettingsRepository(database),
    backup: createBackupRepository(database),
    tours: createTourRepository(database),
  };
  await repositories.settings.setLanguage("en");
}

function mount(storage = {}) {
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App
        storage={{
          ...repositories,
          issue: null,
          nearlyFull: false,
          ...storage,
        }}
      />
    </I18nextProvider>,
  );
}

const main = () => document.querySelector("main");
const button = (name) => screen.getByRole("button", { name });
const launcher = () => button("Help, guided tour: the backup");

beforeEach(async () => {
  vi.clearAllMocks();
  window.location.hash = "#/household/backup";
  URL.createObjectURL = vi.fn();
  await open();
});

afterEach(async () => {
  const { name } = database;
  database.close();
  await Dexie.delete(name);
});

describe("the guided tour in the application", () => {
  it("says once, for the whole application, where the tours are (ALG-02)", async () => {
    mount();
    expect(
      await screen.findByText(/Each page has a guided tour/),
    ).toBeVisible();
    fireEvent.click(button("Close this message"));
    expect(screen.queryByText(/Each page has a guided tour/)).toBeNull();
    await waitFor(async () =>
      expect(await repositories.tours.get("help-hint")).toMatchObject({
        state: "seen",
      }),
    );
    expect(await repositories.tours.get("backup")).toBeNull();

    mount();
    await screen.findAllByRole("button", {
      name: "Help, guided tour: the backup, new",
    });
    expect(screen.queryByText(/Each page has a guided tour/)).toBeNull();
  });

  it("starts from the offer, and freezes the screen behind its card", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );

    expect(
      screen.getByRole("dialog", { name: "Download a backup" }),
    ).toHaveFocus();
    expect(main()).toHaveAttribute("inert");
    expect(screen.queryByText(/Each page has a guided tour/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Download a backup" }),
    ).toHaveAttribute("data-tour-active", "true");
    await waitFor(async () =>
      expect((await repositories.tours.get("backup")).state).toBe("seen"),
    );
  });

  it("shows the six steps in order, then gives the screen back (VIS-04)", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    for (let step = 1; step <= 5; step += 1) {
      expect(screen.getByText(`Step ${step} of 6`)).toBeInTheDocument();
      fireEvent.click(button("Next"));
    }
    expect(screen.getByText("Step 6 of 6")).toBeInTheDocument();
    fireEvent.click(button("Finish"));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(main()).not.toHaveAttribute("inert");
    expect(document.querySelector("[data-tour-active]")).toBeNull();
    expect(launcher()).toHaveFocus();
  });

  it("can go back, and quit at any step with Escape (VIS-02)", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    fireEvent.click(button("Next"));
    fireEvent.click(button("Next"));
    fireEvent.click(button("Back"));
    expect(screen.getByText("Step 2 of 6")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(main()).not.toHaveAttribute("inert");
    expect(launcher()).toHaveFocus();
  });

  it("starts again from the button, and remembers it as seen (VIS-03)", async () => {
    await repositories.tours.remember("backup", "declined", 1);
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(launcher()).toHaveFocus();
    await waitFor(async () =>
      expect(await repositories.tours.get("backup")).toMatchObject({
        state: "seen",
        version: 3,
      }),
    );
  });

  it("marks the tour again after it has been changed (VIS-10)", async () => {
    await repositories.tours.remember("backup", "declined", 0);
    mount();
    expect(
      await screen.findByRole("button", {
        name: "Help, guided tour: the backup, new",
      }),
    ).toBeInTheDocument();
  });

  it("changes none of the user's data, and saves and restores nothing (T-18)", async () => {
    await database.table("settings").put({
      id: "extra",
      language: "fr",
      createdAt: "t0",
      updatedAt: "t0",
      deletedAt: null,
    });
    const before = await repositories.backup.readAll();
    const applySpy = vi.spyOn(repositories.backup, "apply");
    const undoSpy = vi.spyOn(repositories.backup, "undoLast");

    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    for (let step = 1; step <= 5; step += 1) {
      fireEvent.click(button("Next"));
    }
    fireEvent.click(button("Finish"));

    expect(await repositories.backup.readAll()).toEqual(before);
    expect(applySpy).not.toHaveBeenCalled();
    expect(undoSpy).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(await repositories.backup.canUndo()).toBe(false);
  });

  it("can still be started when nothing can be remembered", () => {
    mount({ tours: null });
    expect(screen.queryByText(/Each page has a guided tour/)).toBeNull();
    fireEvent.click(launcher());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("is in the language of the application (VIS-07)", async () => {
    window.location.hash = "#/household/settings";
    mount();
    const language = screen.getByRole("combobox", { name: "Language" });
    fireEvent.change(language, { target: { value: "fr" } });
    window.location.hash = "#/household/backup";
    expect(
      await screen.findByRole("button", {
        name: "Aide, visite guidée\u00a0: la sauvegarde",
      }),
    ).toBeInTheDocument();
  });
});
