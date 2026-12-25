import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createSettingsRepository } from "./settingsRepository.js";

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

describe("settings repository", () => {
  it("has no language before one is chosen", async () => {
    const { database } = await open();
    expect(await createSettingsRepository(database).getLanguage()).toBeNull();
  });

  it("keeps the language after the application is closed and reopened", async () => {
    const first = await open();
    await createSettingsRepository(first.database).setLanguage("en");
    first.database.close();

    const second = await open(first.name);
    expect(await createSettingsRepository(second.database).getLanguage()).toBe(
      "en",
    );
  });

  it("stores one settings record with the common fields", async () => {
    const { database } = await open();
    const repository = createSettingsRepository(database, {
      now: clock("t1", "t2"),
    });
    await repository.setLanguage("fr");
    await repository.setLanguage("en");
    const records = await database.table("settings").toArray();
    expect(records).toEqual([
      {
        id: "settings",
        language: "en",
        priceThreshold: 1,
        createdAt: "t1",
        updatedAt: "t2",
        deletedAt: null,
      },
    ]);
  });

  it("writes nothing when the language is already the saved one", async () => {
    const { database } = await open();
    const repository = createSettingsRepository(database, {
      now: clock("t1", "t2"),
    });
    await repository.setLanguage("fr");
    await repository.setLanguage("fr");
    const record = await database.table("settings").get("settings");
    expect(record.updatedAt).toBe("t1");
  });

  it("keeps when the recipes were saved, and the weekly reminder (SAV-06)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getRecipeBackup()).toEqual({
      lastAt: null,
      reminder: true,
    });
    await settings.setRecipeBackupAt("2026-12-08T09:00:00.000Z");
    await settings.setRecipeReminder(false);
    expect(await settings.getRecipeBackup()).toEqual({
      lastAt: "2026-12-08T09:00:00.000Z",
      reminder: false,
    });
  });

  it("keeps which recipes of the project are suspended (SUS-01)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getSuspendedProjectRecipes()).toEqual([]);
    // Both at once: neither is lost.
    await Promise.all([
      settings.setProjectRecipeSuspended("leaf-soup", true),
      settings.setProjectRecipeSuspended("stem-pie", true),
    ]);
    expect(await settings.getSuspendedProjectRecipes()).toEqual([
      "leaf-soup",
      "stem-pie",
    ]);
    await settings.setProjectRecipeSuspended("leaf-soup", false);
    expect(await settings.getSuspendedProjectRecipes()).toEqual(["stem-pie"]);
  });

  it("keeps the strength of the backgrounds, subtle by default (FND-05)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getBackdrop()).toBe("subtle");
    await settings.setBackdrop("none");
    expect(await settings.getBackdrop()).toBe("none");
  });

  it("keeps the theme, light by default (THM-02)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getTheme()).toBe("light");
    await settings.setTheme("system");
    expect(await settings.getTheme()).toBe("system");
  });

  it("notes prices while shopping until the user turns it off (ALG-03)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getPriceEntry()).toBe(true);
    await settings.setPriceEntry(false);
    expect(await settings.getPriceEntry()).toBe(false);
  });

  it("remembers the sections left open, none at first (LIS-06)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getOpenFolds()).toEqual([]);
    await settings.setOpenFolds(["menus.more", "recipes.more"]);
    expect(await settings.getOpenFolds()).toEqual([
      "menus.more",
      "recipes.more",
    ]);
  });
});

describe("the foods ticked to cook with what is left (DIS-01)", () => {
  it("are none at first, then those of last time", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getFridgeFoods()).toEqual([]);
    await settings.setFridgeFoods(["carrot", "cheese"]);
    expect(await settings.getFridgeFoods()).toEqual(["carrot", "cheese"]);
  });

  it("remember for how many, once told (DIS-06)", async () => {
    const { database } = await open();
    const settings = createSettingsRepository(database);
    expect(await settings.getFridgePeople()).toBeNull();
    await settings.setFridgePeople(1);
    expect(await settings.getFridgePeople()).toBe(1);
  });
});

describe("the meals planned (MEN-32)", () => {
  it("are all planned until one is skipped, and the last one stays", async () => {
    const { database } = await open();
    const repository = createSettingsRepository(database);
    expect(await repository.getPlannedMeals()).toHaveLength(4);
    await Promise.all(
      ["breakfast", "snack", "lunch", "dinner"].map((meal) =>
        repository.setMealPlanned(meal, false),
      ),
    );
    expect(await repository.getPlannedMeals()).toEqual(["dinner"]);
    await repository.setMealPlanned("breakfast", true);
    expect(await repository.getPlannedMeals()).toEqual(["breakfast", "dinner"]);
  });
});
