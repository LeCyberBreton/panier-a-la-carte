import { useId } from "react";

import { SUBGROUPS } from "../../domain/ingredients/subgroups.js";
import { STATUSES } from "../../domain/verdict/statuses.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";

function StatusRow({ subgroup, value, onChange }) {
  const { t, group } = useIngredientTexts();
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{group(subgroup)}</label>
      <select
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(subgroup, event.target.value)}
      >
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`trial.status.${status}`)}
          </option>
        ))}
      </select>
    </>
  );
}

/**
 * One choice for each sub-group: tolerated, moderate or limited.
 * @param {{statuses: Record<string, string>,
 *   onChange: (subgroup: string, status: string) => void}} props
 */
export function StatusPicker({ statuses, onChange }) {
  const { t } = useIngredientTexts();
  return (
    <fieldset className={styles.grid}>
      <legend>{t("trial.person")}</legend>
      {SUBGROUPS.map((subgroup) => (
        <StatusRow
          key={subgroup}
          subgroup={subgroup}
          value={statuses[subgroup]}
          onChange={onChange}
        />
      ))}
    </fieldset>
  );
}
