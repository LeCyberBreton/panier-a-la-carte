import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { Labelled } from "../prices/Labelled.jsx";
import controls from "../shopping/inStore/Controls.module.css";
import { useResource } from "../shopping/useResource.js";

const LEVELS = ["none", "1", "2", "3"];

/**
 * The budget of the household, from 1 to 3 like the cost of a recipe
 * (FOY-16, S20). A preference: dearer recipes are ranked lower, never left
 * out.
 * @param {{settings: object}} props The settings repository.
 */
export function BudgetSetting({ settings }) {
  const { t } = useTranslation();
  const load = useCallback(() => settings.getHouseholdBudget(), [settings]);
  const { value, loaded, error, run } = useResource(load);
  const choose = (level) =>
    run(() =>
      settings.setHouseholdBudget(level === "none" ? null : Number(level)),
    );
  return (
    <>
      <Labelled label={t("household.budget.label")}>
        {(id) => (
          <select
            id={id}
            className={controls.input}
            value={loaded ? String(value ?? "none") : "none"}
            onChange={(event) => choose(event.target.value)}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {t(`recipes.cost.${level}`)}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      <p>{t("household.budget.note")}</p>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
    </>
  );
}
