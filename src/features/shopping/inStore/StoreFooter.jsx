import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "../../../ui/components/IconAction.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Plus } from "../../../ui/icons/index.js";
import { UndoNotice } from "../../../ui/UndoNotice.jsx";
import { useOnce } from "../../../ui/useOnce.js";
import { NameInput } from "../NameInput.jsx";
import styles from "./Controls.module.css";

// Ticking and unticking say nothing: the box shows it (ERG-04, P4). What
// the sheet of a missing item did is said, with a way back.
const UNDO_TEXTS = { notFound: "undoNotFound", replaced: "undoReplaced" };

/** Adds an article without leaving the aisle (CRS-33). */
function QuickAdd({ entries, onAdd, onDone }) {
  const { t } = useTranslation();
  const id = useId();
  const [label, setLabel] = useState("");
  const inputRef = useRef(null);
  const add = useOnce(onAdd);
  const submit = async (event) => {
    event.preventDefault();
    if (label.trim() && (await add(label.trim()))) {
      setLabel("");
      onDone();
    }
  };
  return (
    <form className={styles.add} onSubmit={submit}>
      <label htmlFor={id} className={styles.hidden}>
        {t("inStore.add")}
      </label>
      <NameInput
        id={id}
        ref={inputRef}
        className={styles.input}
        placeholder={t("inStore.add")}
        // Opened on purpose, to type at once.
        autoFocus
        // Above the field: the footer sits at the bottom of the screen.
        above
        entries={entries}
        value={label}
        onText={setLabel}
        onPick={(name) => setLabel(name) || inputRef.current.focus()}
      />
      <button type="submit" className={styles.primary}>
        {t("shopping.add")}
      </button>
      <IconAction kind="close" label={t("inStore.closeAdd")} onClick={onDone} />
    </form>
  );
}

/**
 * Within reach of the thumb (UX-01): undo what a missing item became, go to
 * the till, and a "+" that opens the quick add (P7), so that the till stays
 * the one main action.
 * @param {{last: {item: object, status: string}|null, onUndo: () => void,
 *   entries?: object[],
 *   onAdd: (label: string) => Promise<boolean>,
 *   till?: import("react").ReactNode}} props
 */
export function StoreFooter({ last, onUndo, onAdd, entries, till }) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  const said = last && UNDO_TEXTS[last.status];
  return (
    <div className={styles.footer}>
      <UndoNotice
        message={said && t(`inStore.${said}`, { name: last.item.label })}
        action={t("inStore.undo")}
        onUndo={onUndo}
      />
      {adding ? (
        <QuickAdd
          entries={entries}
          onAdd={onAdd}
          onDone={() => setAdding(false)}
        />
      ) : (
        <div className={styles.actions}>
          <div className={styles.till}>{till}</div>
          <button
            type="button"
            className={styles.plus}
            aria-label={t("inStore.add")}
            title={t("inStore.add")}
            onClick={() => setAdding(true)}
          >
            <Icon glyph={Plus} />
          </button>
        </div>
      )}
    </div>
  );
}
