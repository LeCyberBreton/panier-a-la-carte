import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
  await storage.people.create({ name: "Sam", kind: "guest" });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash, language = "en") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};
const week = () => storage.weeks.forMonday("2026-12-07");

describe("a week of menus (MEN, 2.2)", () => {
  it("has an entry in the navigation bar", async () => {
    mount("#/shopping");
    const nav = await screen.findByRole("navigation", {
      name: "Main navigation",
    });
    expect(within(nav).getByRole("link", { name: "Menus" })).toHaveAttribute(
      "href",
      "#/menus",
    );
  });

  it("is prepared with the members at the 28 meals, and its limits", async () => {
    mount("#/menus/2026-12-09");
    fireEvent.click(
      await screen.findByRole("button", { name: "Prepare this week" }),
    );
    const tuesday = await screen.findByRole("region", {
      name: "Tuesday, December 8",
    });
    // The times of a day are read in its detail, not under each day (I6),
    // reached from any of its meals (A15).
    expect(within(tuesday).queryByText(/Preparation/)).toBeNull();
    expect(within(tuesday).getAllByText("Choose a dish")).toHaveLength(4);
    fireEvent.click(
      within(tuesday).getByRole("link", {
        name: "Lunch on Tuesday, December 8",
      }),
    );
    fireEvent.click(await screen.findByText("More choices"));
    fireEvent.click(screen.getByRole("link", { name: "Times of this day" }));
    expect(
      await screen.findByText(
        "Times that apply: Preparation 20 minutes · cooking 60 minutes",
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Back to the week" }));
    await screen.findByRole("region", { name: "Sunday, December 13" });
    window.location.hash = "#/menus/2026-12-07/2026-12-13";
    expect(
      await screen.findByText(
        "Times that apply: Preparation 60 minutes · cooking no limit",
      ),
    ).toBeVisible();
    expect((await week()).slots).toHaveLength(28);
  });

  it("sets the guests, a picnic, no meal and a free meal of a slot", async () => {
    await storage.weeks.create("2026-12-07", []);
    mount("#/menus/2026-12-07/5");
    expect(
      await screen.findByRole("heading", {
        name: "Tuesday lunch",
      }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("checkbox", { name: "Sam" }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Picnic (to take away, cold)" }),
    );
    const free = screen.getByLabelText(
      "Free meal, without a recipe (in words)",
    );
    fireEvent.change(free, { target: { value: "Restaurant" } });
    fireEvent.blur(free);
    await waitFor(async () =>
      expect((await week()).slots[5]).toMatchObject({
        picnic: true,
        freeText: "Restaurant",
      }),
    );
    expect((await week()).slots[5].guests).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "No meal" }));
    await waitFor(async () =>
      expect((await week()).slots[5].state).toBe("noMeal"),
    );
  });
});

describe("the time limits of each day (MEN-01 to MEN-03)", () => {
  it("change one day, and are copied to others", async () => {
    mount("#/menus/times");
    const tuesday = await screen.findByRole("group", { name: "Tuesday" });
    fireEvent.change(within(tuesday).getByLabelText("Cooking"), {
      target: { value: "none" },
    });
    await waitFor(async () =>
      expect((await storage.settings.getDayLimits()).tuesday.cook).toBeNull(),
    );
    // The screen must have read the change before it copies it.
    await waitFor(() =>
      expect(within(tuesday).getByLabelText("Cooking")).toHaveValue("none"),
    );
    const copy = screen.getByRole("group", { name: "Copy the times of a day" });
    fireEvent.change(within(copy).getByLabelText("Day to copy"), {
      target: { value: "tuesday" },
    });
    fireEvent.click(within(copy).getByRole("checkbox", { name: "Friday" }));
    fireEvent.click(within(copy).getByRole("button", { name: "Copy" }));
    await waitFor(async () =>
      expect((await storage.settings.getDayLimits()).friday).toEqual({
        prep: 20,
        cook: null,
      }),
    );
  });

  it("is in French too", async () => {
    mount("#/menus/2026-12-07", "fr");
    expect(await screen.findByText("7–13 décembre")).toBeVisible();
  });
});
