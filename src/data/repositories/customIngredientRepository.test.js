import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createCustomIngredientRepository } from "./customIngredientRepository.js";

let name;
let database;
let repository;

beforeEach(async () => {
  name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  repository = createCustomIngredientRepository(database);
});

afterEach(async () => {
  database.close();
  await Dexie.delete(name);
});

const SOUP = { name: "My soup", aisle: "other", unit: "g" };
const leaf = { origin: "catalogue", id: "leaf", customId: null };

describe("the user's own ingredients (CAT-03)", () => {
  it("adds one without any limit, so it stays unevaluated", async () => {
    const created = await repository.createOwn(SOUP);
    expect(created).toMatchObject({ baseId: null, thresholds: {}, ...SOUP });
    expect(created.pieceWeightG).toBeNull();
    expect(await repository.all()).toEqual([created]);
  });

  it("keeps the weight of a piece or the density of a liquid", async () => {
    const piece = { ...SOUP, unit: "piece", pieceWeightG: 60 };
    expect(await repository.createOwn(piece)).toMatchObject({
      pieceWeightG: 60,
      densityGPerMl: null,
    });
    const liquid = { ...SOUP, unit: "ml", densityGPerMl: 1.03 };
    expect(await repository.createOwn(liquid)).toMatchObject({
      densityGPerMl: 1.03,
    });
  });

  it("renames, removes and brings one back", async () => {
    const { id } = await repository.createOwn(SOUP);
    await repository.updateOwn(id, { name: "Your soup" });
    expect((await repository.all())[0].name).toBe("Your soup");
    await repository.remove(id);
    expect(await repository.all()).toEqual([]);
    await repository.restore(id);
    expect(await repository.all()).toHaveLength(1);
  });

  it("sets the limits of its own sub-groups on the same record", async () => {
    const created = await repository.createOwn(SOUP);
    const own = { origin: "own", id: created.id, customId: created.id };
    await repository.setLimit(own, "gos", { limitG: 4 });
    await repository.setLimit(own, "lactose", { free: true });
    const [record] = await repository.all();
    expect(record.thresholds).toEqual({
      gos: { limitG: 4 },
      lactose: { free: true },
    });
    await repository.resetLimit(own, "gos");
    // An own ingredient stays when it has no limit left: it is not a correction.
    expect((await repository.all())[0].thresholds).toEqual({
      lactose: { free: true },
    });
  });
});

describe("the corrections of the catalogue (CAT-04)", () => {
  it("creates a correction on the first change, and then reuses it", async () => {
    await repository.setLimit(leaf, "gos", { limitG: 2 });
    await repository.setLimit(leaf, "fructose", { limitG: 0 });
    const records = await repository.all();
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      baseId: "leaf",
      name: null,
      thresholds: { gos: { limitG: 2 }, fructose: { limitG: 0 } },
    });
  });

  it("goes back to the catalogue's limit, and drops an empty correction", async () => {
    await repository.setLimit(leaf, "gos", { limitG: 2 });
    const [record] = await repository.all();
    const known = { ...leaf, customId: record.id };
    await repository.resetLimit(known, "gos");
    expect(await repository.all()).toEqual([]);
    // Correcting again revives the same record instead of piling up new ones.
    await repository.setLimit(leaf, "gos", { limitG: 3 });
    const again = await repository.all();
    expect(again).toHaveLength(1);
    expect(again[0].id).toBe(record.id);
    expect(again[0].thresholds).toEqual({ gos: { limitG: 3 } });
  });

  it("ignores a reset of a limit that was never corrected", async () => {
    await repository.resetLimit(leaf, "gos");
    expect(await repository.all()).toEqual([]);
  });

  it("refuses an unknown sub-group or a limit that is not valid", async () => {
    await expect(
      repository.setLimit(leaf, "sugar", { limitG: 1 }),
    ).rejects.toThrow(TypeError);
    await expect(
      repository.setLimit(leaf, "gos", { limitG: -1 }),
    ).rejects.toThrow(TypeError);
    expect(await repository.all()).toEqual([]);
  });
});
