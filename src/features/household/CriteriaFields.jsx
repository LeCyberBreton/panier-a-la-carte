import { useId, useState } from "react";

import styles from "./Household.module.css";

/**
 * Boxes to tick, one per code, in a group with its title. With `bare`, the
 * title is only the name of the group, for a screen that shows it already.
 * A change is a function of the saved codes: another may just have been made.
 * @param {{legend: string, codes: string[], chosen: string[],
 *   label: (code: string) => string, bare?: boolean,
 *   onChange: (change: (saved: string[]) => string[]) => void}} props The
 *   group and its codes.
 */
export function TickGroup({ legend, codes, chosen, label, bare, onChange }) {
  const toggle = (code) => {
    const off = chosen.includes(code);
    onChange((saved) =>
      off
        ? saved.filter((item) => item !== code)
        : codes.filter((item) => item === code || saved.includes(item)),
    );
  };
  return (
    <fieldset className={bare ? styles.bare : styles.group}>
      <legend className={bare ? styles.hidden : undefined}>{legend}</legend>
      {codes.map((code) => (
        <label key={code} className={styles.tick}>
          <input
            type="checkbox"
            checked={chosen.includes(code)}
            onChange={() => toggle(code)}
          />
          {label(code)}
        </label>
      ))}
    </fieldset>
  );
}

/**
 * A text kept when the field is left, not at each letter.
 * @param {{label: string, value: string,
 *   onChange: (value: string) => void}} props The field.
 */
export function TextCriterion({ label, value, onChange }) {
  const id = useId();
  const [text, setText] = useState(value);
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.field}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => text.trim() !== value && onChange(text.trim())}
      />
    </>
  );
}
