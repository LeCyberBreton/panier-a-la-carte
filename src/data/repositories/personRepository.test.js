import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { tickingClock } from "../fixtures.js";
import { randomId } from "../records.js";
import { createPersonRepository } from "./personRepository.js";

let database;
let people;

beforeEach(async () => {
  database = createDatabase(`test-${randomId()}`);
  await database.open();
  people = createPersonRepository(database, { now: tickingClock() });
});

afterEach(() => {
  database.close();
  return Dexie.delete(database.name);
});

describe("the person repository (FOY-01 to FOY-05)", () => {
  it("creates people from a name and keeps them in order", async () => {
    await people.create({ name: "Alex" });
    await people.create({ name: "Guest", kind: "guest" });
    expect((await people.all()).map((person) => person.name)).toEqual([
      "Alex",
      "Guest",
    ]);
  });

  it("proposes the portion of a new age band, then keeps the one chosen", async () => {
    const { id } = await people.create({ name: "Kim" });
    await people.setAgeBand(id, "child");
    expect((await people.all())[0]).toMatchObject({
      ageBand: "child",
      coefficient: 0.6,
    });
    await people.setCoefficient(id, 0.8);
    await people.rename(id, " Alexis ");
    await people.setKind(id, "guest");
    expect((await people.all())[0]).toMatchObject({
      name: "Alexis",
      kind: "guest",
      coefficient: 0.8,
    });
  });

  it("removes a person, and puts it back (UX-02)", async () => {
    const { id } = await people.create({ name: "Lee" });
    await people.remove(id);
    expect(await people.all()).toEqual([]);
    await people.restore(id);
    expect((await people.all())[0].name).toBe("Lee");
  });
});
