import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import {
  CHEESE_MILKS,
  CHEESE_PASTES,
} from "../../domain/ingredients/courses.js";
import { useResource } from "../shopping/useResource.js";
import { TickGroup } from "./CriteriaFields.jsx";
import styles from "./Household.module.css";

const GROUPS = { paste: CHEESE_PASTES, milk: CHEESE_MILKS };

/**
 * The cheeses of the lunches and dinners: whether the menus propose any
 * (MEN-36), then the types wanted, each to untick (MEN-35). It holds for the
 * whole household and for the meals proposed from then on.
 * @param {{settings: object}} props The settings repository.
 */
export function CheeseSetting({ settings }) {
  const { t } = useTranslation();
  const load = useCallback(() => settings.getCheese(), [settings]);
  const { value, error, run } = useResource(load);
  const on = value?.on ?? true;
  const skipped = value?.skipped ?? [];
  return (
    <>
      <label className={styles.tick}>
        <input
          type="checkbox"
          checked={on}
          onChange={() => run(() => settings.setCheeseInMenus(!on))}
        />
        {t("household.cheese.label")}
      </label>
      <p className={styles.note}>{t("household.cheese.note")}</p>
      {on &&
        Object.entries(GROUPS).map(([group, types]) => (
          <TickGroup
            key={group}
            legend={t(`household.cheese.${group}`)}
            codes={types}
            chosen={types.filter((type) => !skipped.includes(type))}
            label={(type) => t(`ingredients.cheese.${type}`)}
            onChange={(change) =>
              run(() => settings.setCheeseTypes(types, change))
            }
          />
        ))}
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
    </>
  );
}
