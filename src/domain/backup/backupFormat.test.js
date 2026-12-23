import { describe, expect, it } from "vitest";

import {
  BACKUP_FORMAT,
  BACKUP_TYPE,
  BACKUP_VERSION,
  backupFileName,
  buildBackup,
} from "./backupFormat.js";

describe("buildBackup", () => {
  it("wraps the tables in the envelope of the specification", () => {
    const tables = { settings: [] };
    expect(buildBackup(tables, "2026-12-04T10:00:00.000Z")).toEqual({
      format: "fodmap-app",
      version: BACKUP_VERSION,
      type: "backup",
      exportedAt: "2026-12-04T10:00:00.000Z",
      tables,
    });
  });

  it("keeps the format name stable whatever the application is called", () => {
    expect(BACKUP_FORMAT).toBe("fodmap-app");
    expect(BACKUP_TYPE).toBe("backup");
  });
});

describe("backupFileName", () => {
  it("names the file after the local day, with a text ending", () => {
    expect(backupFileName(new Date(2026, 11, 4, 23, 59))).toBe(
      "sauvegarde-2026-12-04.json.txt",
    );
    expect(backupFileName(new Date(2026, 0, 9))).toBe(
      "sauvegarde-2026-01-09.json.txt",
    );
  });
});
