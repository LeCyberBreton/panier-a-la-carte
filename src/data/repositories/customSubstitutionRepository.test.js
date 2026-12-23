import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { tickingClock } from "../fixtures.js";
import { randomId } from "../records.js";
import { createCustomSubstitutionRepository } from "./customSubstitutionRepository.js";

let name;
let database;
let repository;

beforeEach(async () => {
  name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  repository = createCustomSubstitutionRepository(database, {
    now: tickingClock(),
  });
});

afterEach(async () => {
  database.close();
  await Dexie.delete(name);
});

const PAIR = { fromId: "leaf", toId: "stem", ratio: 0.5, role: "aromatic" };

describe("the user's own substitutions (SUB-04)", () => {
  it("adds one, with a note or without", async () => {
    const plain = await repository.create(PAIR);
    expect(plain).toMatchObject({ ...PAIR, note: null, deletedAt: null });
    const noted = await repository.create({ ...PAIR, note: "  Chopped " });
    expect(noted.note).toBe("Chopped");
    expect(await repository.all()).toEqual([plain, noted]);
  });

  it("refuses a replacement that makes no sense", async () => {
    const bad = [
      { ...PAIR, toId: "leaf" },
      { ...PAIR, fromId: "" },
      { ...PAIR, ratio: 0 },
      { ...PAIR, ratio: Number.NaN },
      { ...PAIR, role: "magic" },
    ];
    for (const input of bad) {
      await expect(repository.create(input)).rejects.toThrow(TypeError);
    }
    expect(await repository.all()).toEqual([]);
  });

  it("changes the ratio, the role and the note", async () => {
    const { id } = await repository.create({ ...PAIR, note: "old" });
    await repository.update(id, { ratio: 2, role: "binder", note: "" });
    expect((await repository.all())[0]).toMatchObject({
      ratio: 2,
      role: "binder",
      note: null,
    });
    await expect(repository.update(id, { ratio: -1 })).rejects.toThrow(
      TypeError,
    );
  });

  it("removes one and brings it back", async () => {
    const { id } = await repository.create(PAIR);
    await repository.remove(id);
    expect(await repository.all()).toEqual([]);
    await repository.restore(id);
    expect(await repository.all()).toHaveLength(1);
  });
});
