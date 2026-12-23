import { useTranslation } from "react-i18next";

import styles from "./Journal.module.css";

/**
 * Chooses one value among chips, "not noted" first (JRN-02): a score from 0
 * to 10, or a Bristol type.
 * @param {{legend: string, hint?: string, name: string,
 *   options: {value: number, label: string}[], value: number|null,
 *   column?: boolean, onChange: (value: number|null) => void}} props
 */
export function ScaleField({
  legend,
  hint,
  name,
  options,
  value,
  column,
  onChange,
}) {
  const { t } = useTranslation();
  const all = [{ value: null, label: t("journal.notNoted") }, ...options];
  return (
    <fieldset className={styles.scale}>
      <legend>{legend}</legend>
      {hint && <p className={styles.hint}>{hint}</p>}
      <div className={column ? styles.column : styles.chips}>
        {all.map((option) => (
          <label key={String(option.value)} className={styles.chip}>
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
