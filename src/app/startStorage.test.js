import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { databaseName } from "../data/db/schema.js";
import { createSettingsRepository } from "../data/repositories/settingsRepository.js";
import { createDatabase } from "../data/db/createDatabase.js";
import { startStorage } from "./startStorage.js";

const mode = "test-start";
const healthy = {
  persisted: async () => true,
  estimate: async () => ({ usage: 1, quota: 100 }),
};

afterEach(() => Dexie.delete(databaseName(mode)));

describe("startStorage", () => {
  it("starts with no saved language on a new device", async () => {
    const found = await startStorage({ mode, storage: healthy });
    expect(found).toMatchObject({
      savedLanguage: null,
      issue: null,
      nearlyFull: false,
    });
    expect(found.settings).not.toBeNull();
    expect(await found.backup.canUndo()).toBe(false);
    expect(await found.tours.get("backup")).toBeNull();
  });

  it("returns the language saved by a previous visit", async () => {
    const earlier = createDatabase(databaseName(mode));
    await earlier.open();
    await createSettingsRepository(earlier).setLanguage("en");
    earlier.close();

    const found = await startStorage({ mode, storage: healthy });
    expect(found.savedLanguage).toBe("en");
  });

  it("reports a nearly full storage", async () => {
    const storage = {
      ...healthy,
      estimate: async () => ({ usage: 95, quota: 100 }),
    };
    expect((await startStorage({ mode, storage })).nearlyFull).toBe(true);
  });

  it("still starts when the browser refuses to keep the data", async () => {
    const storage = {
      persist: async () => false,
      persisted: async () => false,
    };
    const found = await startStorage({ mode, storage });
    expect(found.issue).toBeNull();
  });

  it("still starts when asking the browser fails", async () => {
    const storage = {
      persisted: async () => {
        throw new Error("refused");
      },
      estimate: async () => {
        throw new Error("refused");
      },
    };
    const found = await startStorage({ mode, storage });
    expect(found).toMatchObject({ issue: null, nearlyFull: false });
  });

  it("starts without storage and says why when the database cannot open", async () => {
    const blocked = {
      indexedDB: {
        open: () => {
          throw new Error("blocked");
        },
      },
    };
    const found = await startStorage({
      mode,
      storage: healthy,
      database: blocked,
    });
    expect(found.settings).toBeNull();
    expect(found.backup).toBeNull();
    expect(found.tours).toBeNull();
    expect(found.savedLanguage).toBeNull();
    expect(found.issue.kind).toBe("unavailable");
    expect(found.issue.error).toBeInstanceOf(Error);
  });
});
