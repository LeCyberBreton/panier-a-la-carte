import { useId } from "react";

import styles from "./Ingredients.module.css";

/**
 * A list to choose one code from, with its label.
 * @param {{label: string, value: string, options: string[],
 *   onChange: (value: string) => void, text: (code: string) => string}} props
 *   The label, the code chosen, the codes, and how to name one.
 */
export function Choice({ label, value, options, onChange, text }) {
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
