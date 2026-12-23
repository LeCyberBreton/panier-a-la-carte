import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createPersonRepository } from "./personRepository.js";

let database;
let people;
let alex;

beforeEach(async () => {
  database = createDatabase(`test-${randomId()}`);
  await database.open();
  people = createPersonRepository(database);
  alex = await people.create({ name: "Alex" });
});

afterEach(() => {
  database.close();
  return Dexie.delete(database.name);
});

const symptoms = async (person = alex) =>
  (await people.get(person.id)).symptoms;

describe("the personal symptoms of a person (JRN-03, J2)", () => {
  it("start with none, and are added shown, for that person only", async () => {
    const sam = await people.create({ name: "Sam" });
    expect(alex.symptoms).toEqual([]);
    await people.addSymptom(alex.id, "  Nausea ");
    expect(await symptoms()).toMatchObject([
      { label: "Nausea", hidden: false },
    ]);
    expect(await symptoms(sam)).toEqual([]);
  });

  it("ignore an empty name", async () => {
    await people.addSymptom(alex.id, "   ");
    expect(await symptoms()).toEqual([]);
  });

  it("are renamed and hidden, never deleted, keeping their id", async () => {
    await people.addSymptom(alex.id, "Nausea");
    const [first] = await symptoms();
    await people.renameSymptom(alex.id, first.id, "Queasiness");
    await people.setSymptomHidden(alex.id, first.id, true);
    expect(await symptoms()).toEqual([
      { id: first.id, label: "Queasiness", hidden: true },
    ]);
    await people.setSymptomHidden(alex.id, first.id, false);
    expect((await symptoms())[0].hidden).toBe(false);
  });
});
