import { useId } from "react";

import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

const CHOICES = [10, 15, 20, 30, 45, 60, 90, 120, 180];

/**
 * A limit in minutes, or no limit (MEN-02).
 * @param {{label: string, value: number|null,
 *   onChange: (value: number|null) => void}} props The limit.
 */
export function Minutes({ label, value, onChange }) {
  const { minutes } = useMenuTexts();
  const id = useId();
  const choices = [...new Set([...CHOICES, value ?? 10])].sort((a, b) => a - b);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className={styles.field}
        value={value ?? "none"}
        onChange={(event) =>
          onChange(
            event.target.value === "none" ? null : Number(event.target.value),
          )
        }
      >
        {choices.map((choice) => (
          <option key={choice} value={choice}>
            {minutes(choice)}
          </option>
        ))}
        <option value="none">{minutes(null)}</option>
      </select>
    </div>
  );
}

/**
 * Limits forced on a date or a meal (MEN-05): when ticked, they start from
 * those that apply, and can be changed; when not, those that apply are shown.
 * A change is a function of the saved limits: another may just have been made.
 * @param {{legend: string, forced: object|null, applied: object,
 *   onChange: (change: (saved: object|null) => object|null) => void}} props
 *   The limits.
 */
export function ForcedLimits({ legend, forced, applied, onChange }) {
  const { t, limits } = useMenuTexts();
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
      <p>{t("menus.applied", { limits: limits(applied) })}</p>
      <label className={styles.tick}>
        <input
          type="checkbox"
          checked={forced !== null}
          onChange={() => onChange(() => (forced ? null : { ...applied }))}
        />
        {t("menus.force")}
      </label>
      {forced && (
        <>
          <Minutes
            label={t("menus.prep")}
            value={forced.prep}
            onChange={(prep) =>
              onChange((saved) => ({ ...(saved ?? forced), prep }))
            }
          />
          <Minutes
            label={t("menus.cook")}
            value={forced.cook}
            onChange={(cook) =>
              onChange((saved) => ({ ...(saved ?? forced), cook }))
            }
          />
        </>
      )}
    </fieldset>
  );
}
