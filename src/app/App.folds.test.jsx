import { act, fireEvent, render, screen } from "@testing-library/react";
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

beforeEach(() => {
  mode = `test-${randomId()}`;
  window.location.hash = "#/recipes";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = async () => {
  const storage = await startStorage({ mode });
  const view = render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
  return { storage, ...view };
};
const fold = async () =>
  (
    await screen.findByRole("heading", { name: "More actions", level: 2 })
  ).closest("details");

describe("the sections left open (LIS-06)", () => {
  it("stay open, or closed, at the next visit", async () => {
    const first = await mount();
    const details = await fold();
    expect(details).not.toHaveAttribute("open");
    details.open = true;
    act(() => {
      fireEvent(details, new Event("toggle"));
    });
    await vi.waitFor(async () =>
      expect(await first.storage.settings.getOpenFolds()).toEqual([
        "recipes.more",
      ]),
    );
    first.unmount();

    const second = await mount();
    expect(await fold()).toHaveAttribute("open");
    const again = await fold();
    again.open = false;
    act(() => {
      fireEvent(again, new Event("toggle"));
    });
    await vi.waitFor(async () =>
      expect(await second.storage.settings.getOpenFolds()).toEqual([]),
    );
  });
});
