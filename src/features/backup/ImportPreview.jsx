import { useState } from "react";
import { useTranslation } from "react-i18next";

import styles from "./Backup.module.css";

const MODES = ["merge", "replace"];
const COUNTS = ["added", "changed", "deleted", "removed"];

function ModeChoice({ mode, onMode, prefix }) {
  const { t } = useTranslation();
  return (
    <fieldset>
      <legend>{t(`${prefix}.mode.legend`)}</legend>
      {MODES.map((name) => (
        <label key={name} className={styles.choice}>
          <input
            type="radio"
            name="restore-mode"
            checked={mode === name}
            onChange={() => onMode(name)}
          />
          <span>
            {t(`${prefix}.mode.${name}`)}
            <span className={styles.hint}>
              {t(`${prefix}.mode.${name}Hint`)}
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function Counts({ plan }) {
  const { t } = useTranslation();
  if (plan.isEmpty) {
    return <p>{t("backup.preview.nothing")}</p>;
  }
  return (
    <ul>
      {COUNTS.filter((name) => plan.summary[name] > 0).map((name) => (
        <li key={name}>
          {t(`backup.preview.${name}`, { count: plan.summary[name] })}
        </li>
      ))}
    </ul>
  );
}

function ReplaceConfirm({ checked, onChange, prefix }) {
  const { t } = useTranslation();
  return (
    <label className={styles.choice}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{t(`${prefix}.replace.confirm`)}</span>
    </label>
  );
}

function Buttons({ canApply, onApply, onCancel }) {
  const { t } = useTranslation();
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.button}
        disabled={!canApply}
        onClick={onApply}
      >
        {t("backup.apply")}
      </button>
      <button type="button" className={styles.button} onClick={onCancel}>
        {t("backup.cancel")}
      </button>
    </div>
  );
}

/**
 * Shows what a backup would change, and lets the user choose how to apply it
 * (JSN-24, JSN-26). Replacing everything needs an explicit confirmation.
 * @param {object} props The backup date, its plan, the mode, the actions, and
 *   where the texts of the modes are: "backup" for all the data, "recipes.backup"
 *   for the recipes alone.
 */
export function ImportPreview(props) {
  const { exportedAt, plan, mode, onMode, onApply, onCancel } = props;
  const prefix = props.prefix ?? "backup";
  const { t, i18n } = useTranslation();
  const [understood, setUnderstood] = useState(false);
  const date = new Date(exportedAt).toLocaleDateString(i18n.resolvedLanguage);
  const needsConfirm = mode === "replace";

  return (
    <div className={styles.panel}>
      <h4>{t("backup.preview.title", { date })}</h4>
      <Counts plan={plan} />
      <ModeChoice
        prefix={prefix}
        mode={mode}
        onMode={(name) => {
          setUnderstood(false);
          onMode(name);
        }}
      />
      {needsConfirm && (
        <ReplaceConfirm
          prefix={prefix}
          checked={understood}
          onChange={setUnderstood}
        />
      )}
      <Buttons
        canApply={!plan.isEmpty && (!needsConfirm || understood)}
        onApply={onApply}
        onCancel={onCancel}
      />
    </div>
  );
}
