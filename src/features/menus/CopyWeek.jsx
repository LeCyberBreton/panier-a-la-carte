import { useId, useState } from "react";

import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * Prepares a week as a copy of a past one (MEN-26), to check again.
 * @param {{planning: object, weeks: object, monday: string}} props The
 *   planning of the week, the repository of the weeks, and the Monday.
 */
export function CopyWeek({ planning, weeks, monday }) {
  const { t, short } = useMenuTexts();
  const id = useId();
  const { past } = planning.value;
  const [chosen, setChosen] = useState(past[0]?.id ?? "");
  if (past.length === 0) {
    return null;
  }
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.copyWeek")}</legend>
      <label htmlFor={id}>{t("menus.copyWeekFrom")}</label>
      <select
        id={id}
        className={styles.field}
        value={chosen}
        onChange={(event) => setChosen(event.target.value)}
      >
        {past.map((week) => (
          <option key={week.id} value={week.id}>
            {t("menus.weekOf", { date: short(week.startDate) })}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={styles.button}
        onClick={() => planning.run(() => weeks.copy(chosen, monday))}
      >
        {t("menus.copyThisWeek")}
      </button>
    </fieldset>
  );
}
