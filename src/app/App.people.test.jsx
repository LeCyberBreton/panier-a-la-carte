import { fireEvent, render, screen, within } from "@testing-library/react";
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
  // The tour of the backup is not what these tests look at.
  await storage.tours.remember("backup", "declined", 1);
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (language = "en") => {
  window.location.hash = "#/household";
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const add = (label, action, name) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: action }));
};
const people = () => screen.getByRole("list", { name: "Who eats at home?" });

describe("the people of the household (FOY-01 to FOY-05)", () => {
  it("adds a member and a guest with a name only", async () => {
    mount();
    await screen.findByText("No one yet: add the first person.");
    add("Name or nickname", "Add to the household", "Alex");
    expect(
      await within(people()).findByText(
        "Household member · 11 years and over · eats 1 adult share",
      ),
    ).toBeVisible();
    add("Name of a guest", "Add a guest", "Sam");
    expect(
      await within(people()).findByText(
        "Guest · 11 years and over · eats 1 adult share",
      ),
    ).toBeVisible();
    expect((await storage.people.all()).map((p) => p.name)).toEqual([
      "Alex",
      "Sam",
    ]);
  });

  it("proposes the portion of an age band, then keeps the one typed", async () => {
    await storage.people.create({ name: "Kim" });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Edit Kim" }));
    fireEvent.change(screen.getByLabelText("Age band"), {
      target: { value: "child" },
    });
    expect(
      await within(people()).findByText(
        "Household member · 4 to 10 years · eats 0.6 adult share",
      ),
    ).toBeVisible();
    const portion = screen.getByLabelText("Portion (1 = an adult's portion)");
    fireEvent.change(portion, { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent("above 0, up to 3");
    fireEvent.change(portion, { target: { value: "0,8" } });
    expect(
      await within(people()).findByText(
        "Household member · 4 to 10 years · eats 0.8 adult share",
      ),
    ).toBeVisible();
    expect((await storage.people.all())[0].coefficient).toBe(0.8);
  });

  it("writes the portion in the language of the app, not of the system", async () => {
    await storage.people.create({ name: "Kim", ageBand: "child" });
    mount("fr");
    expect(
      await screen.findByText(
        "Membre du foyer · 4 à 10 ans · mange 0,6 part d’adulte",
      ),
    ).toBeVisible();
  });

  it("removes a person from the edit panel, with an undo (UX-02)", async () => {
    await storage.people.create({ name: "Lee" });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Edit Lee" }));
    fireEvent.click(await screen.findByRole("button", { name: "Delete Lee" }));
    expect(
      await screen.findByText("Lee deleted from the household."),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Undo the deletion" }));
    expect(await within(people()).findByText("Lee")).toBeVisible();
  });

  it("is in French too", async () => {
    mount("fr");
    expect(
      await screen.findByRole("heading", {
        name: "Qui mange à la maison\u00a0?",
      }),
    ).toBeVisible();
  });
});
