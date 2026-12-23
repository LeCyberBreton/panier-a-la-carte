import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import controls from "../shopping/inStore/Controls.module.css";
import { useResource } from "../shopping/useResource.js";
import { Labelled } from "./Labelled.jsx";

const CHOICES = [0.5, 1, 2, 5, 10];

/**
 * From which change a price is said to rise or fall (REF-20).
 * @param {{settings: {getPriceThreshold: Function,
 *   setPriceThreshold: Function}}} props The settings repository.
 */
export function ThresholdSetting({ settings }) {
  const { t, i18n } = useTranslation();
  const load = useCallback(() => settings.getPriceThreshold(), [settings]);
  const { value, loaded, error, run } = useResource(load);
  const format = new Intl.NumberFormat(i18n.resolvedLanguage);
  return (
    <>
      <Labelled label={t("prices.threshold")}>
        {(id) => (
          <select
            id={id}
            className={controls.input}
            value={loaded ? value : ""}
            onChange={(event) =>
              run(() => settings.setPriceThreshold(Number(event.target.value)))
            }
          >
            {CHOICES.map((choice) => (
              <option key={choice} value={choice}>
                {t("prices.percent", { value: format.format(choice) })}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
    </>
  );
}
