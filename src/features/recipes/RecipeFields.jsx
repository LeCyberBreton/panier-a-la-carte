import { useId } from "react";

import styles from "./Recipes.module.css";

/** A labelled text or number field. */
export function TextField({ label, value, onChange, numeric = false }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.field}
        inputMode={numeric ? "numeric" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}

/** A labelled text of several lines. */
export function TextArea({ label, hint, value, onChange }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className={styles.field}
        aria-describedby={hint ? `${id}-hint` : undefined}
        rows={6}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </>
  );
}

/** A labelled choice among codes, each written by `text`. */
export function Choice({ label, value, options, text, onChange }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {text(option)}
          </option>
        ))}
      </select>
    </>
  );
}

/** A box to tick, with its label. */
export function Tick({ label, checked, onChange }) {
  return (
    <label className={styles.tick}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

/**
 * Several boxes to tick under one heading; the value keeps the order of the
 * options.
 */
export function TickGroup({ legend, options, value, text, onChange }) {
  const toggle = (option, on) =>
    onChange(options.filter((o) => (o === option ? on : value.includes(o))));
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <Tick
          key={option}
          label={text(option)}
          checked={value.includes(option)}
          onChange={(on) => toggle(option, on)}
        />
      ))}
    </fieldset>
  );
}
