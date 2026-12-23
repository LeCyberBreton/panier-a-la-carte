import { useId } from "react";

import styles from "./Field.module.css";

/**
 * A field of the theme: its label above, then the control, then a hint or
 * what is wrong (DSG-06). The control receives the ids that tie them.
 * @param {{label: string, hint?: string, error?: string|null,
 *   className?: string,
 *   children: (ids: {id: string, "aria-describedby"?: string,
 *     "aria-invalid"?: boolean}) => import("react").ReactNode}} props
 */
export function Field({ label, hint, error, className, children }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({
        id,
        "aria-describedby": note ? noteId : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {note && (
        <p id={noteId} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </div>
  );
}
