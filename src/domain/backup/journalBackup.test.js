import { describe, expect, it } from "vitest";

import { backupTables, buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";
import { planImport } from "./planImport.js";

const time = "2026-12-01T10:00:00.000Z";
const entry = (extra = {}) => ({
  id: "j1",
  personId: "p1",
  at: "2026-12-01T08:30",
  pain: null,
  bloating: 0,
  gas: 5,
  custom: { s1: 4 },
  meals: [],
  bristol: null,
  note: "",
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const read = (record) =>
  parseBackup(JSON.stringify(buildBackup({ journalEntry: [record] }, time)));

describe("the journal in a backup (2.9)", () => {
  it("keeps what was noted, and what was not (JRN-02)", () => {
    expect(read(entry()).backup.tables.journalEntry).toEqual([entry()]);
  });

  it("stands for no personal symptom in an entry saved before them", () => {
    const { custom, meals, ...older } = entry();
    expect(custom).toEqual({ s1: 4 });
    const [kept] = read(older).backup.tables.journalEntry;
    expect(kept).toMatchObject({ custom: {}, meals });
  });

  it("keeps the meals linked, and refuses a state it does not know (J6)", () => {
    const meal = {
      date: "2026-12-01",
      meal: "dinner",
      state: "changed",
      name: "Soup",
      ingredientIds: ["leek"],
      eaten: "Pizza",
    };
    expect(
      read(entry({ meals: [meal] })).backup.tables.journalEntry[0].meals,
    ).toEqual([meal]);
    expect(read(entry({ meals: [{ ...meal, state: "ate" }] })).ok).toBeFalsy();
  });

  it("refuses a personal score out of the scale (JRN-03)", () => {
    expect(read(entry({ custom: { s1: 11 } })).ok).toBeFalsy();
    expect(read(entry({ custom: { s1: null } })).ok).toBeFalsy();
    expect(read(entry({ custom: [4] })).ok).toBeFalsy();
  });

  it("refuses a score out of the scale, or a moment without its time", () => {
    expect(read(entry({ gas: 11 })).ok).toBeFalsy();
    expect(read(entry({ bristol: 0 })).ok).toBeFalsy();
    expect(read(entry({ at: "2026-12-01" })).ok).toBeFalsy();
  });
});

describe("the landmarks in a backup (2.11)", () => {
  const person = (extra = {}) => ({
    id: "p1",
    name: "Alex",
    kind: "member",
    ageBand: "adult",
    coefficient: 1,
    createdAt: time,
    updatedAt: time,
    deletedAt: null,
    ...extra,
  });
  const readPerson = (record) =>
    parseBackup(JSON.stringify(buildBackup({ person: [record] }, time)));

  it("stand for nothing classed or ignored in an older file", () => {
    const [kept] = readPerson(person()).backup.tables.person;
    expect(kept).toMatchObject({ watch: [], dismissed: {} });
  });

  it("keep what the user classed, and refuse what is not a list or a count", () => {
    const set = { watch: ["leek"], dismissed: { leek: 3 } };
    expect(readPerson(person(set)).backup.tables.person[0]).toMatchObject(set);
    expect(readPerson(person({ watch: "leek" })).ok).toBeFalsy();
    expect(readPerson(person({ dismissed: { leek: -1 } })).ok).toBeFalsy();
  });
});

describe("a backup without the journal (J3)", () => {
  const local = { journalEntry: [entry()], settings: [] };

  it("leaves the journal of the device as it is, even when replacing", () => {
    const file = buildBackup({ settings: [] }, time);
    const { backup } = parseBackup(JSON.stringify(file));
    expect(backup.tables).not.toHaveProperty("journalEntry");
    const plan = planImport(local, backup.tables, "replace");
    expect(plan.tables).not.toHaveProperty("journalEntry");
  });

  it("is made by leaving the table out of the file", () => {
    expect(backupTables(local, true)).toBe(local);
    expect(backupTables(local, false)).toEqual({ settings: [] });
  });
});

describe("the journal data of the people, without the journal (J3)", () => {
  const stamp = "2026-12-01T10:00:00.000Z";
  const later = "2026-12-05T10:00:00.000Z";
  const person = (extra = {}) => ({
    id: "p1",
    name: "Alex",
    kind: "member",
    ageBand: "adult",
    coefficient: 1,
    triggers: ["onion"],
    symptoms: [{ id: "s1", label: "Nausea", hidden: false }],
    watch: ["leek"],
    dismissed: { rice: 3 },
    createdAt: stamp,
    updatedAt: stamp,
    deletedAt: null,
    ...extra,
  });

  it("are left out of the file, the triggers staying", () => {
    const { person: people } = backupTables({ person: [person()] }, false);
    expect(people[0]).toMatchObject({
      symptoms: [],
      watch: [],
      dismissed: {},
      triggers: ["onion"],
    });
    expect(backupTables({ person: [person()] }, true).person[0].watch).toEqual([
      "leek",
    ]);
  });

  it("stay on the device when such a file is restored, merged or replacing", () => {
    const file = backupTables({ person: [person()] }, false);
    const changed = { ...file.person[0], name: "Alexis", updatedAt: later };
    for (const mode of ["merge", "replace"]) {
      const plan = planImport(
        { person: [person()] },
        { person: [changed] },
        mode,
      );
      expect(plan.tables.person.writes[0]).toMatchObject({
        name: "Alexis",
        symptoms: [{ id: "s1", label: "Nausea", hidden: false }],
        watch: ["leek"],
        dismissed: { rice: 3 },
      });
    }
  });

  it("come with the file when it holds the journal", () => {
    const changed = person({ name: "Alexis", watch: [], updatedAt: later });
    const incoming = { person: [changed], journalEntry: [] };
    const plan = planImport({ person: [person()] }, incoming, "merge");
    expect(plan.tables.person.writes[0].watch).toEqual([]);
  });

  it("are empty for a person the device does not know", () => {
    const file = backupTables({ person: [person()] }, false);
    const plan = planImport({ person: [] }, { person: file.person }, "merge");
    expect(plan.tables.person.writes[0].watch).toEqual([]);
  });
});
