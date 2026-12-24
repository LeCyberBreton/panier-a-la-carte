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
  await storage.people.create({ name: "Alex" });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash = "#/journal", language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const button = (name) => screen.getByRole("button", { name });
const main = () => document.querySelector("main");
const active = (target) =>
  expect(document.querySelector(`[data-tour="${target}"]`)).toHaveAttribute(
    "data-tour-active",
    "true",
  );

describe("the tour of the journal (VIS)", () => {
  it("is marked until it is seen, and offers nothing in the page (VIS-10, ALG-01)", async () => {
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Help, guided tour: the journal, new",
      }),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(async () =>
      expect(await storage.tours.get("journal")).toMatchObject({
        state: "seen",
        version: 3,
      }),
    );
    unmount();
    mount();
    await screen.findByRole("button", {
      name: "Help, guided tour: the journal",
    });
  });

  it("points at each part of the journal in six steps and changes no data", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    expect(main()).toHaveAttribute("inert");
    expect(screen.getByText("Step 1 of 6")).toBeVisible();
    active("journal-add");
    for (const target of [null, "journal-days", "journal-landmarks"]) {
      fireEvent.click(button("Next"));
      if (target) {
        active(target);
      }
    }
    fireEvent.click(button("Next"));
    fireEvent.click(button("Next"));
    expect(screen.getByText("Step 6 of 6")).toBeVisible();
    expect(screen.getByText("A landmark, not a medical opinion")).toBeVisible();
    fireEvent.click(button("Finish"));
    expect(main()).not.toHaveAttribute("inert");
    expect(await storage.journal.all()).toEqual([]);
  });

  it("ends by itself on a new entry, and is in French", async () => {
    const { unmount } = mount();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Help, guided tour/ }),
    );
    window.location.hash = "#/journal/new";
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(main()).not.toHaveAttribute("inert");
    expect(screen.queryByRole("button", { name: /Guided tour/ })).toBeNull();
    unmount();
    mount("#/journal", "fr");
    expect(
      await screen.findByRole("button", {
        name: "Aide, visite guidée\u00a0: le journal",
      }),
    ).toBeVisible();
  });
});
