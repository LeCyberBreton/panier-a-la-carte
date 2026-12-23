import { useId } from "react";
import { useTranslation } from "react-i18next";

import {
  FODMAP_STATUSES,
  eliminationFodmap,
} from "../../domain/household/criteria.js";
import { SUBGROUPS } from "../../domain/ingredients/subgroups.js";
import styles from "./Household.module.css";

function Status({ code, value, onChange }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{t(`ingredients.subgroup.${code}`)}</label>
      <select
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {FODMAP_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`household.criteria.fodmapStatus.${status}`)}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * How much of each FODMAP sub-group a person takes (FOY-10), and the
 * elimination preset that limits the six at once (FOY-11).
 * @param {{fodmap: Record<string, string>,
 *   onChange: (change: (saved: Record<string, string>) =>
 *   Record<string, string>) => void}} props The statuses, and how to change
 *   them from those saved.
 */
export function FodmapCriteria({ fodmap, onChange }) {
  const { t } = useTranslation();
  return (
    <fieldset className={styles.group}>
      <legend>{t("household.criteria.fodmap")}</legend>
      <p className={styles.note}>{t("household.criteria.fodmapNote")}</p>
      {SUBGROUPS.map((code) => (
        <Status
          key={code}
          code={code}
          value={fodmap[code]}
          onChange={(status) =>
            onChange((saved) => ({ ...saved, [code]: status }))
          }
        />
      ))}
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(eliminationFodmap)}
      >
        {t("household.criteria.elimination")}
      </button>
    </fieldset>
  );
}
