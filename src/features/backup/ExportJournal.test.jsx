import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import english from "../../i18n/en/common.json";
import { ExportSection } from "./ExportSection.jsx";
import { downloadText } from "./downloadText.js";

vi.mock("./downloadText.js", () => ({ downloadText: vi.fn() }));

const text = english.backup.export;
const entry = { id: "j1", personId: "p1", at: "2026-12-01T08:30" };
const backup = {
  readAll: async () => ({ settings: [], journalEntry: [entry] }),
};

const exportWith = async (journal) => {
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <ExportSection backup={backup} />
    </I18nextProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: text.button }));
  const box = screen.getByLabelText(text.journal);
  if (box.checked !== journal) {
    fireEvent.click(box);
  }
  fireEvent.click(screen.getByRole("button", { name: text.confirm }));
  await waitFor(() => expect(downloadText).toHaveBeenCalled());
  return JSON.parse(downloadText.mock.calls[0][1]);
};

describe("the journal in a full backup (JRN-23, J3)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("has a box, checked, and says what the journal holds", async () => {
    const file = await exportWith(true);
    expect(file.tables.journalEntry).toEqual([entry]);
  });

  it("warns about the health information before the file is made", () => {
    render(
      <I18nextProvider i18n={createI18n("en")}>
        <ExportSection backup={backup} />
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: text.button }));
    expect(screen.getByLabelText(text.journal)).toBeChecked();
    expect(screen.getByText(text.journalWarning)).toBeVisible();
    expect(downloadText).not.toHaveBeenCalled();
  });

  it("leaves the journal out of the file when unchecked", async () => {
    const file = await exportWith(false);
    expect(file.tables).not.toHaveProperty("journalEntry");
    expect(file.tables).toHaveProperty("settings");
  });
});
