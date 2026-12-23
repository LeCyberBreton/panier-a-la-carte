import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { createJournalRepository } from "./journalRepository.js";

let database;
let journal;
const content = {
  personId: "p1",
  at: "2026-12-10T08:30",
  pain: 3,
  bloating: null,
  gas: null,
  custom: { s1: 6 },
  meals: [
    {
      date: "2026-12-10",
      meal: "lunch",
      state: "skipped",
      name: "Soup",
      ingredientIds: ["leek"],
      eaten: "left over",
    },
  ],
  bristol: 4,
  note: "  after lunch ",
};

beforeEach(async () => {
  database = createDatabase(`journal-${Math.random()}`);
  await database.open();
  journal = createJournalRepository(database);
});

afterEach(() => Dexie.delete(database.name));

describe("journal repository", () => {
  it("deletes the whole journal for good, whatever it held (JRN-24)", async () => {
    const kept = await journal.add(content);
    const other = await journal.add({ ...content, note: "second" });
    await journal.remove(other.id);
    await journal.removeAll();
    expect(await journal.all()).toEqual([]);
    // The records stay as deleted, so that an older file does not bring them
    // back, but nothing noted stays in them.
    for (const id of [kept.id, other.id]) {
      const record = await database.table("journalEntry").get(id);
      expect(record).toMatchObject({
        personId: "p1",
        at: "2026-12-10T00:00",
        pain: null,
        bristol: null,
        note: "",
        custom: {},
        meals: [],
      });
      expect(record.deletedAt).not.toBeNull();
    }
  });

  it("adds, changes, removes and restores an entry (JRN-06)", async () => {
    const kept = await journal.add({ ...content, extra: "dropped" });
    expect(kept).toMatchObject({
      ...content,
      meals: [{ ...content.meals[0], eaten: "" }],
      note: "after lunch",
    });
    expect(kept).not.toHaveProperty("extra");
    expect(kept.custom).toEqual({ s1: 6 });
    // What was eaten instead goes with a meal that changed only (JRN-05).
    expect(kept.meals[0]).toMatchObject({ state: "skipped", eaten: "" });
    await journal.update(kept.id, { ...content, pain: null });
    expect((await journal.get(kept.id)).pain).toBeNull();
    await journal.remove(kept.id);
    expect(await journal.all()).toEqual([]);
    expect(await journal.get(kept.id)).toBeNull();
    await journal.restore(kept.id);
    expect(await journal.all()).toHaveLength(1);
  });
});
