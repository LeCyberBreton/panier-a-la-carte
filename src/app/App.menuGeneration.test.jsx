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
const fill = async () => {
  const button = await screen.findByRole("button", {
    name: "Pick the missing meals",
  });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await waitFor(async () =>
    expect(
      (await week()).slots.filter((slot) => slot.recipeId).length,
    ).toBeGreaterThan(20),
  );
};

describe("the generation of the menus (MEN-20 to MEN-25)", () => {
  it("fills the week with recipes that suit the guests", async () => {
    await storage.people.setCriteria(alex.id, { diets: ["vegetarian"] });
    mount("#/menus/2026-12-07");
    await fill();
    const { slots } = await week();
    const ids = slots.map((slot) => slot.recipeId).filter(Boolean);
    expect(ids).not.toContain("roast-pork-vegetables");
    expect(ids).not.toContain("salmon-rice-vegetables");
    const mains = slots.filter((s) => ["lunch", "dinner"].includes(s.meal));
    const used = mains.map((slot) => slot.recipeId).filter(Boolean);
    expect(new Set(used).size).toBe(used.length);
  });

  it("keeps a locked meal when another week is proposed (MEN-21)", async () => {
    mount("#/menus/2026-12-07");
    await fill();
    const { seed, slots } = await week();
    const before = slots[5].recipeId;
    fireEvent.click(
      screen.getByRole("link", { name: "Lunch on Tuesday, December 8" }),
    );
    fireEvent.click(
      await screen.findByRole("checkbox", {
        name: "Keep this dish",
      }),
    );
    await waitFor(async () =>
      expect((await week()).slots[5].state).toBe("locked"),
    );
    expect(
      await screen.findByRole("list", { name: "Other ideas" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Back to the week" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "More actions" }),
    );
    const another = await screen.findByRole("button", {
      name: "Propose another week",
    });
    await waitFor(() => expect(another).toBeEnabled());
    fireEvent.click(another);
    await waitFor(async () => expect((await week()).seed).toBe(seed + 1));
    expect((await week()).slots[5]).toMatchObject({
      recipeId: before,
      state: "locked",
    });
  });

  it("tells why no recipe suits a meal (MEN-25)", async () => {
    const { id } = await week();
    await storage.weeks.setSlot(id, 5, { limits: { prep: 1, cook: null } });
    mount("#/menus/2026-12-07/5");
    expect(await screen.findByText("No recipe suits this meal:")).toBeVisible();
    expect(
      screen.getByText(/Too long for the times of this meal: \d+ recipes/),
    ).toBeVisible();
  });
});
