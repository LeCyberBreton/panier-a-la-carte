import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createBackupRepository } from "./backupRepository.js";
import { createTourRepository } from "./tourRepository.js";

const opened = [];
const names = [];

async function open(name = `pac-test-${randomId()}`) {
  names.push(name);
  const database = createDatabase(name);
  await database.open();
  opened.push(database);
  return { database, name };
}

afterEach(async () => {
  opened.splice(0).forEach((database) => database.close());
  await Promise.all(names.splice(0).map((name) => Dexie.delete(name)));
});

const clock = (...times) => {
  const remaining = [...times];
  return () => remaining.shift();
};

describe("tour repository", () => {
  it("knows nothing about a tour that was never answered", async () => {
    const { database } = await open();
    expect(await createTourRepository(database).get("backup")).toBeNull();
  });

  it("remembers what the user did, with the version of the tour", async () => {
    const { database } = await open();
    const repository = createTourRepository(database, { now: clock("t1") });
    await repository.remember("backup", "declined", 1);
    expect(await repository.get("backup")).toEqual({
      id: "backup",
      state: "declined",
      version: 1,
      createdAt: "t1",
      updatedAt: "t1",
      deletedAt: null,
    });
  });

  it("keeps the answer after the application is closed and reopened", async () => {
    const first = await open();
    await createTourRepository(first.database).remember("backup", "seen", 1);
    first.database.close();

    const second = await open(first.name);
    const record = await createTourRepository(second.database).get("backup");
    expect(record).toMatchObject({ state: "seen", version: 1 });
  });

  it("updates one record per tour, and writes nothing when nothing changes", async () => {
    const { database } = await open();
    const repository = createTourRepository(database, {
      now: clock("t1", "t2", "t3"),
    });
    await repository.remember("backup", "declined", 1);
    await repository.remember("backup", "declined", 1);
    expect((await repository.get("backup")).updatedAt).toBe("t1");
    await repository.remember("backup", "seen", 2);
    expect(await database.table("tours").count()).toBe(1);
    expect(await repository.get("backup")).toMatchObject({
      state: "seen",
      version: 2,
      createdAt: "t1",
      updatedAt: "t2",
    });
  });

  it("keeps the answers of different tours apart", async () => {
    const { database } = await open();
    const repository = createTourRepository(database);
    await repository.remember("backup", "seen", 1);
    await repository.remember("shopping", "declined", 3);
    expect((await repository.get("backup")).state).toBe("seen");
    expect((await repository.get("shopping")).version).toBe(3);
  });

  it("never lets a tour change the data of a backup (T-18)", async () => {
    const { database } = await open();
    await database.table("settings").put({
      id: "settings",
      language: "fr",
      createdAt: "t0",
      updatedAt: "t0",
      deletedAt: null,
    });
    const backup = createBackupRepository(database);
    const before = await backup.readAll();

    await createTourRepository(database).remember("backup", "seen", 1);

    expect(await backup.readAll()).toEqual(before);
    expect(Object.keys(before)).not.toContain("tours");
  });
});
