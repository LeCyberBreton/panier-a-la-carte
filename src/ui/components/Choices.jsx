import { useId } from "react";

import fields from "./Field.module.css";
import styles from "./Choices.module.css";

/**
 * A few choices side by side, all in view, one chosen (P13): easier to read
 * and to touch than a list that opens. They go to the next line rather than
 * being cut (SIM-17).
 * @param {{label: string, hint?: string, error?: string|null,
 *   options: {value: string, label: string}[], value: string,
 *   onChange: (value: string) => void}} props The question, a hint or what
 *   is wrong, the choices, the one chosen, and what to do with a new one.
 */
export function Choices({ label, hint, error, options, value, onChange }) {
  const groupId = useId();
  const noteId = `${groupId}-note`;
  const note = error || hint;
  return (
    <fieldset
      className={styles.choices}
      aria-describedby={note ? noteId : undefined}
    >
      <legend className={fields.label}>{label}</legend>
      <div className={styles.row}>
        {options.map((option) => (
          <label key={option.value} className={styles.choice}>
            <input
              type="radio"
              name={groupId}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {note && (
        <p id={noteId} className={error ? fields.error : fields.hint}>
          {note}
        </p>
      )}
    </fieldset>
  );
}
