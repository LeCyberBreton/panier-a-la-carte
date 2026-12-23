/**
 * The guided tour of the backup screen (2.10). It explains the screen and
 * simulates nothing in the database: the screen is inert while it runs.
 * Raise `version` after an important change, so that the tour is offered
 * again (VIS-10). The texts are under "tours.backup" in the translations.
 * A step with `example` shows a made-up sample; a step without a `target`
 * describes something that is not on screen yet.
 */
export const BACKUP_TOUR = {
  id: "backup",
  version: 3,
  textKey: "tours.backup",
  steps: [
    { target: "backup-export" },
    { target: "backup-export-section", example: true },
    { target: "backup-import" },
    { target: null, example: true },
    { target: null },
    { target: null },
  ],
};
