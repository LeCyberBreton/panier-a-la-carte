import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createDatabase } from "../../data/db/createDatabase.js";
import { createBackupRepository } from "../../data/repositories/backupRepository.js";
import { randomId } from "../../data/records.js";
import { buildBackup } from "../../domain/backup/backupFormat.js";
import { createI18n } from "../../i18n/createI18n.js";
import english from "../../i18n/en/common.json";
import { BackupScreen } from "./BackupScreen.jsx";

const text = english.backup;
const early = "2026-02-01T00:00:00.000Z";
const late = "2026-03-01T00:00:00.000Z";
const setting = (id, updatedAt, language = "fr") => ({
  id,
  language,
  createdAt: early,
  updatedAt,
  deletedAt: null,
});
const backupText = (...settings) =>
  JSON.stringify(buildBackup({ settings }, late));

// jsdom's Blob is not Node's, so it is read with the browser API.
const readBlob = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });

let database;
let onDataChanged;

async function open(records = []) {
  const name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  await database.table("settings").bulkPut(records);
  onDataChanged = vi.fn().mockResolvedValue();
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <BackupScreen
        backup={createBackupRepository(database)}
        onDataChanged={onDataChanged}
      />
    </I18nextProvider>,
  );
  await screen.findByText(text.title);
}

afterEach(async () => {
  const { name } = database;
  database.close();
  await Dexie.delete(name);
});

const stored = async () =>
  (await database.table("settings").orderBy("id").toArray()).map(
    ({ id }) => id,
  );
const paste = (value) => {
  fireEvent.change(screen.getByLabelText(text.import.paste), {
    target: { value },
  });
  fireEvent.click(screen.getByRole("button", { name: text.import.check }));
};
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));

describe("BackupScreen, restoring", () => {
  beforeEach(() => vi.clearAllMocks());

  it("previews a backup, merges it, then undoes it", async () => {
    await open([setting("a", early)]);
    paste(backupText(setting("a", early), setting("b", late)));

    expect(await screen.findByText("1 item added")).toBeInTheDocument();
    click(text.apply);
    expect(await screen.findByText(text.done)).toBeInTheDocument();
    expect(await stored()).toEqual(["a", "b"]);
    expect(onDataChanged).toHaveBeenCalledOnce();

    click(text.undo);
    expect(await screen.findByText(text.undone)).toBeInTheDocument();
    expect(await stored()).toEqual(["a"]);
    expect(
      screen.queryByRole("button", { name: text.undo }),
    ).not.toBeInTheDocument();
  });

  it("applies once for two taps, so that it can still be undone", async () => {
    await open([setting("a", early)]);
    paste(backupText(setting("b", late)));
    await screen.findByText("1 item added");
    const apply = screen.getByRole("button", { name: text.apply });
    fireEvent.click(apply);
    fireEvent.click(apply);
    await screen.findByText(text.done);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(onDataChanged).toHaveBeenCalledOnce();
    click(text.undo);
    await screen.findByText(text.undone);
    expect(await stored()).toEqual(["a"]);
  });

  it("changes nothing until the user confirms", async () => {
    await open();
    paste(backupText(setting("b", late)));
    await screen.findByText("1 item added");
    expect(await stored()).toEqual([]);
    click(text.cancel);
    expect(screen.queryByText("1 item added")).not.toBeInTheDocument();
    expect(await stored()).toEqual([]);
  });

  it("asks for an explicit confirmation before replacing everything", async () => {
    await open([setting("a", early)]);
    paste(backupText(setting("z", late)));
    await screen.findByText("1 item added");

    fireEvent.click(screen.getByLabelText(new RegExp(text.mode.replace)));
    expect(
      screen.getByText("1 item on this device removed"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: text.apply })).toBeDisabled();

    fireEvent.click(screen.getByLabelText(text.replace.confirm));
    click(text.apply);
    await screen.findByText(text.done);
    expect(await stored()).toEqual(["z"]);
  });

  it("asks again when the user switches the way to restore", async () => {
    await open([setting("a", early)]);
    paste(backupText(setting("z", late)));
    await screen.findByText("1 item added");
    fireEvent.click(screen.getByLabelText(new RegExp(text.mode.replace)));
    fireEvent.click(screen.getByLabelText(text.replace.confirm));
    fireEvent.click(screen.getByLabelText(new RegExp(text.mode.merge)));
    fireEvent.click(screen.getByLabelText(new RegExp(text.mode.replace)));
    expect(screen.getByLabelText(text.replace.confirm)).not.toBeChecked();
  });

  it("says when there is nothing to change", async () => {
    await open([setting("a", late)]);
    paste(backupText(setting("a", early)));
    expect(await screen.findByText(text.preview.nothing)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: text.apply })).toBeDisabled();
  });

  it("explains a refusal, and changes no data", async () => {
    await open([setting("a", early)]);
    paste("not a backup");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(text.error.notJson);
    expect(alert).toHaveTextContent(text.error.unchanged);
    expect(await stored()).toEqual(["a"]);
  });

  it("points at the damaged place of a backup", async () => {
    await open();
    paste(
      JSON.stringify({
        ...buildBackup({}, late),
        tables: { settings: [{ id: "x" }] },
      }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "tables.settings[0].createdAt",
    );
  });

  it("reads a backup file chosen on the device", async () => {
    await open();
    const file = {
      size: 100,
      text: async () => backupText(setting("b", late)),
    };
    fireEvent.change(screen.getByLabelText(text.import.file), {
      target: { files: [file] },
    });
    expect(await screen.findByText("1 item added")).toBeInTheDocument();
  });

  it("refuses a file that is too large without reading it", async () => {
    await open();
    const file = { size: 21 * 1024 * 1024, text: vi.fn() };
    fireEvent.change(screen.getByLabelText(text.import.file), {
      target: { files: [file] },
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      text.error.tooLarge,
    );
    expect(file.text).not.toHaveBeenCalled();
  });

  it("offers the undo of an earlier session", async () => {
    await open();
    const repository = createBackupRepository(database);
    await repository.apply({
      tables: { settings: { writes: [setting("n", late)], removals: [] } },
    });
    render(
      <I18nextProvider i18n={createI18n("en")}>
        <BackupScreen backup={repository} onDataChanged={onDataChanged} />
      </I18nextProvider>,
    );
    const buttons = await screen.findAllByRole("button", { name: text.undo });
    expect(buttons.length).toBeGreaterThan(0);
  });
});

describe("BackupScreen, saving", () => {
  let downloads;

  beforeEach(() => {
    downloads = [];
    URL.createObjectURL = vi.fn((blob) => blob);
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function () {
        downloads.push({ name: this.download, blob: this.href });
      },
    );
  });

  afterEach(() => vi.restoreAllMocks());

  it("warns that the file is sensitive before downloading it (JSN-32)", async () => {
    await open([setting("a", early)]);
    click(text.export.button);
    expect(screen.getByText(text.export.warning)).toBeInTheDocument();
    expect(downloads).toEqual([]);
    click(text.cancel);
    expect(screen.queryByText(text.export.warning)).not.toBeInTheDocument();
  });

  it("downloads every record in a named text file", async () => {
    await open([setting("a", early)]);
    click(text.export.button);
    click(text.export.confirm);

    const done = await screen.findByText(
      /Backup downloaded: sauvegarde-\d{4}-\d{2}-\d{2}\.json\.txt\./,
    );
    expect(done).toBeInTheDocument();
    await waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0].name).toMatch(
      /^sauvegarde-\d{4}-\d{2}-\d{2}\.json\.txt$/,
    );
    const blob = URL.createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe("text/plain");
    const content = JSON.parse(await readBlob(blob));
    expect(content).toMatchObject({
      format: "fodmap-app",
      type: "backup",
      version: 1,
    });
    expect(content.tables.settings).toEqual([setting("a", early)]);
  });

  it("says so when the backup cannot be made", async () => {
    const broken = {
      readAll: () => Promise.reject(new Error("closed")),
      canUndo: async () => false,
    };
    render(
      <I18nextProvider i18n={createI18n("en")}>
        <BackupScreen backup={broken} onDataChanged={vi.fn()} />
      </I18nextProvider>,
    );
    click(text.export.button);
    click(text.export.confirm);
    expect(await screen.findByText(text.export.failed)).toBeInTheDocument();
    expect(downloads).toEqual([]);
  });
});
