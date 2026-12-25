import { describe, expect, it } from "vitest";

import { newSlots } from "../menus/week.js";
import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-01T10:00:00.000Z";
const dates = { createdAt: time, updatedAt: time, deletedAt: null };
const MONDAY = "2026-12-07";
const DINNER = 3;
const read = (tables) => parseBackup(JSON.stringify(buildBackup(tables, time)));

const weekWith = (atHand) => {
  const slots = newSlots(MONDAY, ["alex"]);
  slots[DINNER] = { ...slots[DINNER], recipeId: "soup", atHand };
  return read({ week: [{ id: "week", startDate: MONDAY, slots, ...dates }] });
};

describe("cooking with what is left, in a backup (DIS)", () => {
  it("keeps the dish cooked with what was at home", () => {
    const { backup } = weekWith("soup");
    expect(backup.tables.week[0].slots[DINNER].atHand).toBe("soup");
  });

  it("reads the weeks saved before it existed (DAT-10)", () => {
    expect(weekWith(undefined).ok).toBe(true);
  });

  it("refuses a damaged mark on a meal (JSN-11)", () => {
    expect(weekWith({ id: "soup" }).ok).toBe(false);
  });

  it("refuses damaged foods ticked last time (JSN-11)", () => {
    const settings = (fridgeFoods) =>
      read({
        settings: [{ id: "settings", language: "fr", fridgeFoods, ...dates }],
      });
    expect(settings(["carrot"])).toMatchObject({ ok: true });
    expect(settings([{ key: "carrot" }]).ok).toBe(false);
  });

  it("keeps how many eat, and refuses a damaged number (DIS-06)", () => {
    const settings = (fridgePeople) =>
      read({
        settings: [{ id: "settings", language: "fr", fridgePeople, ...dates }],
      });
    const [kept] = settings(3).backup.tables.settings;
    expect(kept.fridgePeople).toBe(3);
    const [older] = settings(undefined).backup.tables.settings;
    expect(older.fridgePeople).toBeNull();
    for (const damaged of [0, 21, 1.5, "2"]) {
      expect(settings(damaged).ok).toBe(false);
    }
  });
});
