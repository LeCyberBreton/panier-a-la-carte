import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../ui/components/Button.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { useOnce } from "../../ui/useOnce.js";
import { useRemoval } from "../shopping/useRemoval.js";
import { EntryFields } from "./EntryFields.jsx";
import {
  draftError,
  draftOf,
  entryOf,
  freshEntry,
  withProposals,
} from "./entryDraft.js";
import styles from "./Journal.module.css";

// Save, and the bin for an entry already kept (SIM-13).
function EntryActions({ onRemove }) {
  const { t } = useTranslation();
  return (
    <div className={styles.actions}>
      <Button type="submit" variant="primary">
        {t("journal.save")}
      </Button>
      {onRemove && (
        <IconAction
          kind="remove"
          label={t("journal.remove")}
          onClick={onRemove}
        />
      )}
    </div>
  );
}

// The form of one entry, new or kept, with its way to be deleted (JRN-06).
function EntryForm({ entry, data, peopleStore, run, onSave, onRemove }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(() => draftOf(entry));
  const [error, setError] = useState(null);
  // Only a new entry proposes meals again; one kept has its own (DAT-08).
  const planned = entry.id ? null : data;
  const set = (patch) =>
    setDraft((now) => withProposals({ ...now, ...patch }, patch, planned));
  const submit = (event) => {
    event.preventDefault();
    const wrong = draftError(draft);
    setError(wrong);
    if (!wrong) {
      onSave(entryOf(draft));
    }
  };
  return (
    <form onSubmit={submit}>
      <EntryFields
        draft={draft}
        people={data.people}
        peopleStore={peopleStore}
        run={run}
        set={set}
      />
      {error && <p role="alert">{t(`journal.${error}`)}</p>}
      <EntryActions onRemove={onRemove} />
    </form>
  );
}

// What keeps the entry typed: a change of the one open, or a new one.
const saver =
  ({ journal, entryId, run, onSaved }) =>
  async (content) => {
    const change = entryId
      ? () => journal.update(entryId, content)
      : () => journal.add(content);
    if (await run(change)) {
      onSaved();
    }
  };

/**
 * Types a new entry, or changes or deletes one (JRN-01, JRN-06). A new one
 * starts with nothing noted, now, for the person proposed (J5, J7).
 * @param {{journal: object, peopleStore: object,
 *   data: {entries: object[], people: object[]}, entryId: string|null,
 *   run: Function, onSaved: () => void}} props
 */
export function EntryScreen({
  journal,
  peopleStore,
  data,
  entryId,
  run,
  onSaved,
}) {
  const { t } = useTranslation();
  const { removed, remove, undo } = useRemoval(journal, run);
  const [fresh] = useState(() => freshEntry(data));
  const entry = entryId ? data.entries.find(({ id }) => id === entryId) : fresh;
  const save = saver({ journal, entryId, run: useOnce(run), onSaved });
  return (
    <>
      <h1>{t(entryId ? "journal.editTitle" : "journal.newTitle")}</h1>
      {!entry && !removed && <p>{t("journal.notFound")}</p>}
      {entry && (
        <EntryForm
          entry={entry}
          data={data}
          peopleStore={peopleStore}
          run={run}
          onSave={save}
          onRemove={entryId ? () => remove(entry) : null}
        />
      )}
      <UndoNotice
        message={
          removed && t("journal.removed", { time: removed.at.slice(11) })
        }
        action={t("shopping.undo")}
        onUndo={undo}
      />
    </>
  );
}
