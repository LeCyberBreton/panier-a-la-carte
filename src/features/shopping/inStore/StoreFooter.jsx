import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "../../../ui/components/IconAction.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Plus } from "../../../ui/icons/index.js";
import { useOnce } from "../../../ui/useOnce.js";
import { NameInput } from "../NameInput.jsx";
import styles from "./Controls.module.css";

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
 * Within reach of the thumb (UX-01): what the last item became, go to the
 * till, and a "+" that opens the quick add (P7), so that the till stays the
 * one main action.
 * @param {{children: import("react").ReactNode, entries?: object[],
 *   onAdd: (label: string) => Promise<boolean>,
 *   till?: import("react").ReactNode}} props
 */
export function StoreFooter({ children, onAdd, entries, till }) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  return (
    <div className={styles.footer}>
      {children}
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
