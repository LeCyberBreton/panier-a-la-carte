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
  window.location.hash = "#/journal";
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
const entry = {
  at: "2026-12-09T20:15",
  pain: 2,
  bloating: null,
  gas: null,
  bristol: 4,
  note: "",
};

describe("the journal (2.9)", () => {
  it("is under More (P13), and asks for a person first", async () => {
    mount();
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "More" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      await screen.findByText("First add a person in Household."),
    ).toBeVisible();
  });

  it("keeps an entry with gas alone, the rest not noted (JRN-01, JRN-02)", async () => {
    const person = await storage.people.create({
      name: "Alex",
      kind: "member",
    });
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Note how I feel" }),
    );
    const select = await screen.findByLabelText("Person");
    // The only person of the household is chosen (J5).
    expect(select).toHaveValue(person.id);
    expect(
      within(screen.getByRole("group", { name: "Pain" })).getByLabelText(
        "Not noted",
      ),
    ).toBeChecked();
    choose("Gas", "5");
    fireEvent.click(button("Save"));
    expect(await screen.findByText("Entry saved.")).toBeVisible();
    expect(screen.getByText("Gas 5")).toBeVisible();
    const [kept] = await storage.journal.all();
    expect(kept).toMatchObject({
      personId: person.id,
      pain: null,
      bloating: null,
      gas: 5,
      bristol: null,
      note: "",
    });
  });

  it("refuses an entry where nothing is noted", async () => {
    await storage.people.create({ name: "Alex", kind: "member" });
    window.location.hash = "#/journal/new";
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));
    expect(
      await screen.findByText(
        "Note at least a symptom, the transit or a note.",
      ),
    ).toBeVisible();
    expect(await storage.journal.all()).toEqual([]);
  });

  it("shows the entries day by day, and proposes the last person (J5)", async () => {
    const alex = await storage.people.create({ name: "Alex", kind: "member" });
    const sam = await storage.people.create({ name: "Sam", kind: "member" });
    await storage.journal.add({ ...entry, personId: alex.id });
    // Made after the first one.
    await new Promise((resolve) => setTimeout(resolve, 5));
    await storage.journal.add({
      ...entry,
      personId: sam.id,
      at: "2026-12-10T08:00",
    });
    mount();
    const days = await screen.findAllByRole("heading", { level: 2 });
    expect(days.map((day) => day.textContent)).toEqual([
      "Thursday, December 10",
      "Wednesday, December 9",
    ]);
    expect(screen.getAllByText("Pain 2 · Bristol 4")).toHaveLength(2);
    fireEvent.click(button("Note how I feel"));
    expect(await screen.findByLabelText("Person")).toHaveValue(sam.id);
  });

  it("changes an entry, deletes it and puts it back (JRN-06)", async () => {
    const alex = await storage.people.create({ name: "Alex", kind: "member" });
    const kept = await storage.journal.add({ ...entry, personId: alex.id });
    mount();
    fireEvent.click(
      await screen.findByRole("link", { name: "20:15, Alex: edit" }),
    );
    await screen.findByRole("group", { name: "Pain" });
    choose("Pain", "Not noted");
    choose("Bloated tummy", "0");
    fireEvent.click(button("Save"));
    await screen.findByText("Entry saved.");
    expect(await storage.journal.get(kept.id)).toMatchObject({
      pain: null,
      bloating: 0,
    });

    fireEvent.click(screen.getByRole("link", { name: "20:15, Alex: edit" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete the entry" }),
    );
    expect(await screen.findByText("Entry of 20:15 deleted.")).toBeVisible();
    expect(await storage.journal.all()).toEqual([]);
    fireEvent.click(button("Undo the deletion"));
    await waitFor(async () =>
      expect(await storage.journal.all()).toHaveLength(1),
    );
  });

  it("says when to see a doctor (SAN-07)", async () => {
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "When to see a doctor" }),
    );
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("fever;")).toBeVisible();
  });
});

describe("deleting the whole journal (JRN-24)", () => {
  it("asks first, says it is for good, then empties it", async () => {
    const alex = await storage.people.create({ name: "Alex", kind: "member" });
    await storage.journal.add({ ...entry, personId: alex.id, note: "secret" });
    mount();
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete the whole journal" }),
    );
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText(/for good/)).toBeVisible();
    fireEvent.click(within(sheet).getByRole("button", { name: "Cancel" }));
    expect(await storage.journal.all()).toHaveLength(1);

    fireEvent.click(button("Delete the whole journal"));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Delete everything",
      }),
    );
    expect(await screen.findByText("Journal deleted.")).toBeVisible();
    expect(await storage.journal.all()).toEqual([]);
    expect(
      screen.queryByRole("button", { name: "Delete the whole journal" }),
    ).toBeNull();
  });
});
