import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { isCourse } from "../domain/menus/courses.js";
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
const extras = (slots) => slots.flatMap((slot) => slot.extras ?? []);

describe("the complements of the balance (M2)", () => {
  it("are proposed by the generation, and can be unticked", async () => {
    mount("#/menus/2026-12-07");
    const button = await screen.findByRole("button", {
      name: "Pick the missing meals",
    });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    await waitFor(async () =>
      expect(extras((await week()).slots).length).toBeGreaterThan(0),
    );
    const { slots } = await week();
    const index = slots.findIndex((slot) =>
      slot.extras.some((extra) => !isCourse(extra)),
    );
    window.location.hash = `#/menus/2026-12-07/${index}`;
    const boxes = await screen.findAllByRole("checkbox", {
      name: /, \d+ (g|ml)$/,
    });
    expect(boxes[0]).toBeChecked();
    expect(screen.getByText(/^\+ /)).toBeVisible();
    fireEvent.click(boxes[0]);
    await waitFor(async () =>
      expect(
        (await week()).slots[index].extras.some((extra) => extra.off),
      ).toBe(true),
    );
  });
});
