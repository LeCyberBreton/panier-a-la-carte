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
let person;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  await storage.tours.remember("backup", "declined", 1);
  person = await storage.people.create({ name: "Alex" });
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
const saved = async () => storage.people.get(person.id);

describe("the needs of a person (FOY-10 to FOY-14, FOY-17)", () => {
  it("opens from the household, and back", async () => {
    mount("#/household");
    fireEvent.click(await screen.findByRole("link", { name: "Needs of Alex" }));
    expect(
      await screen.findByRole("heading", { name: "Needs of Alex" }),
    ).toBeVisible();
    expect(screen.getByText(/stay on this device/)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Back to the household" }),
    ).toHaveAttribute("href", "#/household");
  });

  it("keeps a FODMAP status, and limits all six at once (FOY-10, FOY-11)", async () => {
    mount(`#/household/${person.id}`);
    fireEvent.change(await screen.findByLabelText("Lactose"), {
      target: { value: "moderate" },
    });
    await waitFor(async () =>
      expect((await saved()).fodmap.lactose).toBe("moderate"),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Elimination: limit all six" }),
    );
    await waitFor(async () =>
      expect(Object.values((await saved()).fodmap)).toEqual(
        Array(6).fill("limit"),
      ),
    );
    await waitFor(() =>
      expect(screen.getByLabelText("Lactose")).toHaveValue("limit"),
    );
  });

  it("keeps allergies, diets and the saturated fat preference", async () => {
    mount(`#/household/${person.id}`);
    fireEvent.click(await screen.findByRole("checkbox", { name: "Peanuts" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Vegetarian" }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Prefer less saturated fat" }),
    );
    const other = screen.getByLabelText("Other allergy (in words)");
    fireEvent.change(other, { target: { value: " kiwi " } });
    fireEvent.blur(other);
    await waitFor(async () =>
      expect(await saved()).toMatchObject({
        allergens: ["peanuts"],
        allergyOther: "kiwi",
        diets: ["vegetarian"],
        lessSaturatedFat: true,
      }),
    );
    expect(screen.getByText(/always read the labels/)).toBeVisible();
  });

  it("says when the person is gone", async () => {
    await storage.people.remove(person.id);
    mount(`#/household/${person.id}`, "fr");
    expect(
      await screen.findByRole("heading", { name: "Personne introuvable" }),
    ).toBeVisible();
  });
});

describe("the allergies in two levels (LIS-01)", () => {
  it("say how many are chosen, and open the list on request", async () => {
    await storage.people.setCriteria(person.id, {
      allergens: ["peanuts", "milk"],
    });
    mount(`#/household/${person.id}`);
    const title = await screen.findByText("Allergies: 2 chosen");
    expect(screen.getByLabelText("Peanuts")).not.toBeVisible();
    fireEvent.click(title);
    expect(screen.getByLabelText("Peanuts")).toBeVisible();
    expect(screen.getByLabelText("Peanuts")).toBeChecked();
  });

  it("say that none is chosen, and keep the allergy warning shown", async () => {
    mount(`#/household/${person.id}`);
    expect(await screen.findByText("Allergies: none")).toBeVisible();
    expect(
      screen.getByText(/without making sure an allergen is absent/),
    ).toBeVisible();
  });
});
