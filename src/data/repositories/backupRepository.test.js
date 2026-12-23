import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { planImport } from "../../domain/backup/planImport.js";
import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createBackupRepository } from "./backupRepository.js";

const opened = [];
const names = [];

async function setup(records = []) {
  const name = `pac-test-${randomId()}`;
  names.push(name);
  const database = createDatabase(name);
  await database.open();
  opened.push(database);
  await database.table("settings").bulkPut(records);
  return { database, repository: createBackupRepository(database) };
}

afterEach(async () => {
  opened.splice(0).forEach((database) => database.close());
  await Promise.all(names.splice(0).map((name) => Dexie.delete(name)));
});

const record = (id, updatedAt, extra = {}) => ({
  id,
  language: "fr",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt,
  deletedAt: null,
  ...extra,
});
const early = "2026-02-01T00:00:00.000Z";
const late = "2026-03-01T00:00:00.000Z";
const stored = (database) => database.table("settings").orderBy("id").toArray();

describe("backup repository", () => {
  it("reads every record, deleted ones included, and no internal table", async () => {
    const deleted = record("b", early, { deletedAt: early });
    const { repository } = await setup([record("a", early), deleted]);
    const all = await repository.readAll();
    expect(Object.keys(all)).toEqual([
      "settings",
      "shoppingList",
      "shoppingItem",
      "store",
      "aisleMemory",
      "product",
      "priceRecord",
      "recurringItem",
      "customIngredient",
      "customSubstitution",
      "recipe",
      "person",
      "week",
      "checkout",
      "journalEntry",
    ]);
    expect(all.settings).toHaveLength(2);
    expect(all.settings).toContainEqual(deleted);
  });

  it("applies a merge and undoes it", async () => {
    const local = [record("a", early), record("c", early)];
    const { database, repository } = await setup(local);
    const incoming = {
      settings: [record("a", late, { language: "en" }), record("b", late)],
    };
    const plan = planImport(await repository.readAll(), incoming, "merge");

    await repository.apply(plan);
    expect(await stored(database)).toEqual([
      record("a", late, { language: "en" }),
      record("b", late),
      record("c", early),
    ]);
    expect(await repository.canUndo()).toBe(true);

    expect(await repository.undoLast()).toBe(true);
    expect(await stored(database)).toEqual(local);
    expect(await repository.canUndo()).toBe(false);
  });

  it("applies a replacement and undoes it", async () => {
    const local = [record("a", early), record("b", early)];
    const { database, repository } = await setup(local);
    const plan = planImport(
      await repository.readAll(),
      { settings: [record("z", late)] },
      "replace",
    );

    await repository.apply(plan);
    expect(await stored(database)).toEqual([record("z", late)]);

    await repository.undoLast();
    expect(await stored(database)).toEqual(local);
  });

  it("keeps what was changed after the import when it is undone", async () => {
    const { database, repository } = await setup([record("a", early)]);
    const plan = planImport(
      await repository.readAll(),
      { settings: [record("b", late)] },
      "merge",
    );
    await repository.apply(plan);
    await database.table("settings").put(record("c", late));

    await repository.undoLast();
    expect((await stored(database)).map(({ id }) => id)).toEqual(["a", "c"]);
  });

  it("only remembers the last import", async () => {
    const { database, repository } = await setup();
    for (const id of ["a", "b"]) {
      const plan = planImport(
        await repository.readAll(),
        { settings: [record(id, late)] },
        "merge",
      );
      await repository.apply(plan);
    }
    await repository.undoLast();
    expect((await stored(database)).map(({ id }) => id)).toEqual(["a"]);
    expect(await repository.undoLast()).toBe(false);
  });

  it("has nothing to undo before any import", async () => {
    const { repository } = await setup();
    expect(await repository.canUndo()).toBe(false);
    expect(await repository.undoLast()).toBe(false);
  });

  it("writes nothing at all when one write fails (NF-31)", async () => {
    const { database, repository } = await setup([record("a", early)]);
    const plan = {
      tables: {
        settings: { writes: [record("b", late)], removals: ["a"] },
        missing: { writes: [record("x", late)], removals: [] },
      },
    };
    await expect(repository.apply(plan)).rejects.toThrow();
    expect(await stored(database)).toEqual([record("a", early)]);
    expect(await repository.canUndo()).toBe(false);
  });
});
