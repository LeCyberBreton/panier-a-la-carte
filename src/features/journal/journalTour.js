/**
 * The guided tour of the journal (2.10): adding an entry, the meals linked to
 * it, the days, the landmarks, the backup and deletion, the warning. It
 * changes nothing: the screen is inert while it runs. Raise `version` after an
 * important change (VIS-10). The texts are under "tours.journal" in the
 * translations. A step without a `target` describes what is not on this
 * screen: the form of an entry, and the backup in the household page.
 */
export const JOURNAL_TOUR = {
  id: "journal",
  version: 3,
  textKey: "tours.journal",
  steps: [
    { target: "journal-add", example: true },
    { target: null, example: true },
    { target: "journal-days" },
    { target: "journal-landmarks" },
    { target: null },
    { target: null },
  ],
};
