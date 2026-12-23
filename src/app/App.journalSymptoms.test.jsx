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
  window.location.hash = "#/journal/new";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = () =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
const button = (name) => screen.getByRole("button", { name });
const choose = (legend, label) =>
  fireEvent.click(
    within(screen.getByRole("group", { name: legend })).getByLabelText(label),
  );
const group = (name) => screen.queryByRole("group", { name });

describe("the personal symptoms of the journal (JRN-03, J2)", () => {
  it("are created from the entry, scored, and kept with the entry", async () => {
    const alex = await storage.people.create({ name: "Alex" });
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Symptoms of Alex" }),
    );
    const sheet = await screen.findByRole("dialog");
    fireEvent.change(within(sheet).getByLabelText("New symptom"), {
      target: { value: "Nausea" },
    });
    fireEvent.click(within(sheet).getByRole("button", { name: "Add" }));
    fireEvent.click(within(sheet).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(group("Nausea")).not.toBeNull());
    choose("Nausea", "6");
    fireEvent.click(button("Save"));
    expect(await screen.findByText("Nausea 6")).toBeVisible();
    const [kept] = await storage.journal.all();
    const [symptom] = (await storage.people.get(alex.id)).symptoms;
    expect(kept.custom).toEqual({ [symptom.id]: 6 });
  });

  it("are only offered for their person", async () => {
    const alex = await storage.people.create({ name: "Alex" });
    const sam = await storage.people.create({ name: "Sam" });
    await storage.people.addSymptom(alex.id, "Nausea");
    mount();
    await screen.findByLabelText("Person");
    fireEvent.change(screen.getByLabelText("Person"), {
      target: { value: alex.id },
    });
    expect(group("Nausea")).not.toBeNull();
    fireEvent.change(screen.getByLabelText("Person"), {
      target: { value: sam.id },
    });
    expect(group("Nausea")).toBeNull();
  });

  it("can be renamed and hidden, and a hidden one stays in past entries", async () => {
    const alex = await storage.people.create({ name: "Alex" });
    await storage.people.addSymptom(alex.id, "Nausea");
    const [symptom] = (await storage.people.get(alex.id)).symptoms;
    const kept = await storage.journal.add({
      personId: alex.id,
      at: "2026-12-09T20:15",
      pain: null,
      bloating: null,
      gas: null,
      custom: { [symptom.id]: 4 },
      bristol: null,
      note: "",
    });
    window.location.hash = `#/journal/${kept.id}`;
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Symptoms of Alex" }),
    );
    const sheet = await screen.findByRole("dialog");
    fireEvent.change(within(sheet).getByLabelText("Symptom name"), {
      target: { value: "Queasiness" },
    });
    fireEvent.click(within(sheet).getByRole("button", { name: "Rename" }));
    await waitFor(() => expect(group("Queasiness")).not.toBeNull());
    fireEvent.click(within(sheet).getByRole("button", { name: "Hide" }));
    // Hidden, but this entry holds a score for it.
    expect(
      await within(sheet).findByRole("button", { name: "Show" }),
    ).toBeVisible();
    expect(group("Queasiness")).not.toBeNull();
    expect((await storage.people.get(alex.id)).symptoms[0]).toMatchObject({
      label: "Queasiness",
      hidden: true,
    });
  });
});
