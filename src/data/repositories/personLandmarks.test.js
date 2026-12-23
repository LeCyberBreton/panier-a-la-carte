import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createPersonRepository } from "./personRepository.js";
import { createSettingsRepository } from "./settingsRepository.js";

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

const read = () => people.get(alex.id);

describe("what the user decides of the landmarks (J9, J11)", () => {
  it("start with nothing classed or ignored", () => {
    expect(alex).toMatchObject({ watch: [], dismissed: {}, triggers: [] });
  });

  it("class a food to watch or to avoid, one at a time, or take it off", async () => {
    await people.classify(alex.id, "leek", "watch");
    expect(await read()).toMatchObject({ watch: ["leek"], triggers: [] });
    await people.classify(alex.id, "leek", "avoid");
    expect(await read()).toMatchObject({ watch: [], triggers: ["leek"] });
    await people.classify(alex.id, "leek", null);
    expect(await read()).toMatchObject({ watch: [], triggers: [] });
  });

  it("keep the other triggers of the person", async () => {
    await people.setCriteria(alex.id, { triggers: ["onion"] });
    await people.classify(alex.id, "leek", "avoid");
    await people.classify(alex.id, "leek", "watch");
    expect(await read()).toMatchObject({
      triggers: ["onion"],
      watch: ["leek"],
    });
  });

  it("remember an ignore with the count of that moment", async () => {
    await people.ignore(alex.id, "leek", 3);
    expect((await read()).dismissed).toEqual({ leek: 3 });
  });
});

describe("the switch of the landmarks (J10)", () => {
  it("is on until turned off", async () => {
    const settings = createSettingsRepository(database);
    expect(await settings.getLandmarks()).toBe(true);
    await settings.setLandmarks(false);
    expect(await settings.getLandmarks()).toBe(false);
  });
});
