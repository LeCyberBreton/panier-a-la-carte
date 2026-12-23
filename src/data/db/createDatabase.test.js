import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { randomId } from "../records.js";
import { createDatabase } from "./createDatabase.js";
import { SCHEMA_VERSIONS } from "./schema.js";

const names = [];
const uniqueName = () => {
  const name = `pac-test-${randomId()}`;
  names.push(name);
  return name;
};

afterEach(async () => {
  await Promise.all(names.splice(0).map((name) => Dexie.delete(name)));
});

describe("createDatabase", () => {
  it("opens with every store of the current schema", async () => {
    const database = createDatabase(uniqueName());
    await database.open();
    const expected = SCHEMA_VERSIONS.flatMap(({ stores }) =>
      Object.keys(stores),
    );
    expect(database.tables.map((table) => table.name).sort()).toEqual(
      [...new Set(expected)].sort(),
    );
    database.close();
  });

  it("opens a database made by the first version, with its data (DAT-05)", async () => {
    const name = uniqueName();
    const first = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 1));
    await first.table("settings").put({ id: "settings", language: "fr" });
    first.close();
    expect(first.verno).toBe(1);

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("settings").get("settings")).toEqual({
      id: "settings",
      language: "fr",
      priceThreshold: 1,
    });
    expect(current.tables.map((table) => table.name)).toContain("undo");
    current.close();
  });

  it("opens a database made by the second version, with its data", async () => {
    const name = uniqueName();
    const second = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 2));
    await second.table("settings").put({ id: "settings", language: "en" });
    await second.table("undo").put({ id: "last", tables: {} });
    second.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("settings").get("settings")).toEqual({
      id: "settings",
      language: "en",
      priceThreshold: 1,
    });
    expect(await current.table("undo").get("last")).toEqual({
      id: "last",
      tables: {},
    });
    expect(current.tables.map((table) => table.name)).toContain("tours");
    current.close();
  });

  it("adds the personal ingredients to a database of version 9, losing nothing", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 9));
    await before.table("recurringItem").put({ id: "milk", label: "Milk" });
    before.close();
    expect(before.verno).toBe(9);

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("recurringItem").get("milk")).toEqual({
      id: "milk",
      label: "Milk",
    });
    expect(await current.table("customIngredient").toArray()).toEqual([]);
    current.close();
  });

  it("adds the personal substitutions to a database of version 10, losing nothing", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 10));
    await before.table("customIngredient").put({ id: "c1", name: "Soup" });
    before.close();
    expect(before.verno).toBe(10);

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("customIngredient").get("c1")).toEqual({
      id: "c1",
      name: "Soup",
    });
    expect(await current.table("customSubstitution").toArray()).toEqual([]);
    current.close();
  });

  it("adds the recipes to a database of version 11, losing nothing (LIV-04)", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 11));
    await before.table("customSubstitution").put({ id: "s1", fromId: "leaf" });
    before.close();
    expect(before.verno).toBe(11);

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("customSubstitution").get("s1")).toEqual({
      id: "s1",
      fromId: "leaf",
    });
    expect(await current.table("recipe").toArray()).toEqual([]);
    expect(await current.table("recipeDraft").toArray()).toEqual([]);
    current.close();
  });

  it("adds the people to a database of version 12, losing nothing (LIV-04)", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 12));
    await before.table("recipe").put({ id: "r1", title: "Soup" });
    before.close();
    expect(before.verno).toBe(12);

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("recipe").get("r1")).toEqual({
      id: "r1",
      title: "Soup",
    });
    expect(await current.table("person").toArray()).toEqual([]);
    current.close();
  });

  it("gives the people of version 13 no criteria, losing nothing (LIV-04)", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 13));
    await before
      .table("person")
      .put({ id: "p1", name: "Alex", coefficient: 1 });
    before.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("person").get("p1")).toMatchObject({
      name: "Alex",
      coefficient: 1,
      fodmap: { fructans: "tolerated", gos: "tolerated" },
      allergens: [],
      lessSaturatedFat: false,
    });
    current.close();
  });

  it("adds the weeks to a database of version 14, losing nothing (LIV-04)", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 14));
    await before.table("person").put({ id: "p1", name: "Alex" });
    before.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("person").get("p1")).toMatchObject({
      name: "Alex",
    });
    expect(await current.table("week").toArray()).toEqual([]);
    current.close();
  });

  it("adds the checkouts to a database of version 15, losing nothing (LIV-04)", async () => {
    const name = uniqueName();
    const before = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 15));
    await before.table("week").put({ id: "w1", startDate: "2026-12-07" });
    before.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("week").get("w1")).toMatchObject({
      startDate: "2026-12-07",
    });
    expect(await current.table("checkout").toArray()).toEqual([]);
    current.close();
  });

  it("keeps the data of the previous version through an upgrade", async () => {
    const name = uniqueName();
    const [first] = SCHEMA_VERSIONS;
    const old = createDatabase(name, {}, [first]);
    await old.table("settings").put({ id: "settings", language: "fr" });
    old.close();

    // A fictive next version: a new store, and a field filled in by the upgrade.
    const next = createDatabase(name, {}, [
      first,
      {
        version: 2,
        stores: { notes: "id" },
        upgrade: (transaction) =>
          transaction
            .table("settings")
            .toCollection()
            .modify({ upgraded: true }),
      },
    ]);
    await next.open();
    expect(await next.table("settings").get("settings")).toEqual({
      id: "settings",
      language: "fr",
      upgraded: true,
    });
    expect(next.tables.map((table) => table.name)).toContain("notes");
    next.close();
  });
});
