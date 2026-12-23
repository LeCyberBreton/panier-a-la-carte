import { useId } from "react";
import { useTranslation } from "react-i18next";

import { LineRow } from "./LineRow.jsx";
import { NEW_LIST, openLists } from "./receiveFlow.js";
import styles from "./Receive.module.css";

export function Target({ preview, onChange }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <p>
      <label htmlFor={id}>{t("receive.target")}</label>
      <select
        id={id}
        className={styles.field}
        value={preview.targetKey}
        onChange={(event) => onChange({ targetKey: event.target.value })}
      >
        <option value={NEW_LIST}>
          {t("receive.newList", { name: preview.shared.list.name })}
        </option>
        {openLists(preview.local).map((list) => (
          <option key={list.id} value={list.id}>
            {list.name}
          </option>
        ))}
      </select>
    </p>
  );
}

export function Selection({ onAll }) {
  const { t } = useTranslation();
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.button}
        onClick={() => onAll(true)}
      >
        {t("receive.all")}
      </button>
      <button
        type="button"
        className={styles.button}
        onClick={() => onAll(false)}
      >
        {t("receive.none")}
      </button>
    </div>
  );
}

export function ApplyAll({ preview, onChange }) {
  const { t } = useTranslation();
  const duplicates = preview.lines.filter(
    (line) => line.effect === "duplicate" && line.compatible,
  );
  if (duplicates.length < 2) {
    return null;
  }
  const apply = (mode) =>
    onChange({
      choices: {
        ...preview.choices,
        ...Object.fromEntries(duplicates.map(({ id }) => [id, { mode }])),
      },
    });
  return (
    <div className={styles.actions}>
      {["add", "max"].map((mode) => (
        <button
          key={mode}
          type="button"
          className={styles.button}
          onClick={() => apply(mode)}
        >
          {t(`receive.applyAll.${mode}`)}
        </button>
      ))}
    </div>
  );
}

export function Lines({ preview, onChange }) {
  const { t } = useTranslation();
  const { lines, checked } = preview;
  const toggle = (id) => {
    const next = new Set(checked);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange({ checked: next });
  };
  return (
    <ul className={styles.lines} aria-label={t("receive.lines")}>
      {lines.map((line) => (
        <LineRow
          key={line.id}
          line={line}
          checked={checked.has(line.id)}
          choices={preview.choices}
          onToggle={toggle}
          onChoice={(id, choice) =>
            onChange({ choices: { ...preview.choices, [id]: choice } })
          }
        />
      ))}
    </ul>
  );
}
