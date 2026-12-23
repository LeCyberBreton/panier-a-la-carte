import { useId } from "react";

import styles from "./Prices.module.css";

/**
 * A field under its label.
 * @param {{label: string,
 *   children: (id: string) => import("react").ReactNode}} props
 */
export function Labelled({ label, children }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

/**
 * A box to tick, with its label beside it.
 * @param {{label: string, checked: boolean,
 *   onChange: (checked: boolean) => void}} props
 */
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
