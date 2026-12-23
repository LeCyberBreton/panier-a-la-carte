import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createSettingsRepository } from "./settingsRepository.js";
import { createWeekRepository } from "./weekRepository.js";

let database;
let weeks;

beforeEach(async () => {
  database = createDatabase(`test-${randomId()}`);
  await database.open();
  weeks = createWeekRepository(database);
});

afterEach(() => {
  database.close();
  return Dexie.delete(database.name);
});

describe("the week repository (2.2)", () => {
  it("prepares a week once, and finds it by its Monday", async () => {
    expect(await weeks.forMonday("2026-12-07")).toBeNull();
    const week = await weeks.create("2026-12-07", ["a"]);
    expect(await weeks.create("2026-12-07", ["b"])).toEqual(week);
    expect((await weeks.forMonday("2026-12-07")).slots).toHaveLength(28);
  });

  it("changes one slot and leaves the others", async () => {
    const { id } = await weeks.create("2026-12-07", ["a"]);
    await weeks.setSlot(id, 5, { picnic: true, guests: ["a", "g"] });
    const { slots } = await weeks.forMonday("2026-12-07");
    expect(slots[5]).toMatchObject({ picnic: true, guests: ["a", "g"] });
    expect(slots[4]).toMatchObject({ picnic: false, guests: ["a"] });
  });
});

describe("every week (J6)", () => {
  it("lists the weeks, the earliest first", async () => {
    await weeks.create("2026-12-07", []);
    await weeks.create("2026-11-30", []);
    expect((await weeks.all()).map((week) => week.startDate)).toEqual([
      "2026-11-30",
      "2026-12-07",
    ]);
  });
});

describe("a date of a week (MEN-04, MEN-05)", () => {
  it("becomes a free day, and gets forced limits", async () => {
    const { id } = await weeks.create("2026-12-07", []);
    await weeks.setDate(id, "2026-12-08", { free: true });
    await weeks.setDate(id, "2026-12-08", { limits: { prep: 10, cook: 30 } });
    const { days } = await weeks.forMonday("2026-12-07");
    expect(days["2026-12-08"]).toEqual({
      free: true,
      limits: { prep: 10, cook: 30 },
    });
  });
});

describe("the time limits of each day (MEN-01 to MEN-03)", () => {
  it("start from the initial ones, and copy one day to others", async () => {
    const settings = createSettingsRepository(database);
    expect((await settings.getDayLimits()).sunday).toEqual({
      prep: 60,
      cook: null,
    });
    await settings.setDayLimits(["monday", "friday"], { prep: 30, cook: null });
    const limits = await settings.getDayLimits();
    expect(limits.monday).toEqual({ prep: 30, cook: null });
    expect(limits.friday).toEqual({ prep: 30, cook: null });
    expect(limits.tuesday).toEqual({ prep: 20, cook: 60 });
  });

  it("keep changes made at the same time, and copy the last ones", async () => {
    const settings = createSettingsRepository(database);
    await Promise.all([
      settings.setDayLimits(["tuesday"], { prep: 45 }),
      settings.setDayLimits(["tuesday"], { cook: null }),
      settings.copyDayLimits("tuesday", ["friday"]),
    ]);
    const limits = await settings.getDayLimits();
    expect(limits.tuesday).toEqual({ prep: 45, cook: null });
    expect(limits.friday).toEqual({ prep: 45, cook: null });
  });
});

describe("a past week copied (MEN-26)", () => {
  it("lists the weeks before, and copies one to an empty Monday", async () => {
    const first = await weeks.create("2026-11-30", ["a"]);
    await weeks.create("2026-12-07", ["b"]);
    await weeks.create("2026-12-21", ["c"]);
    await weeks.setSlot(first.id, 5, { recipeId: "r", state: "locked" });
    const before = await weeks.before("2026-12-14");
    expect(before.map((w) => w.startDate)).toEqual([
      "2026-12-07",
      "2026-11-30",
    ]);
    const copy = await weeks.copy(first.id, "2026-12-14");
    expect(copy).toMatchObject({
      startDate: "2026-12-14",
      copiedFrom: "2026-11-30",
    });
    expect(copy.slots[5]).toMatchObject({
      date: "2026-12-15",
      recipeId: "r",
      guests: ["a"],
    });
    expect(await weeks.copy(first.id, "2026-12-14")).toEqual(copy);
  });
});
