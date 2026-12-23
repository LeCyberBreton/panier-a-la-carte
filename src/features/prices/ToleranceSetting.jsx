import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import controls from "../shopping/inStore/Controls.module.css";
import { useResource } from "../shopping/useResource.js";
import { priceTexts } from "./format.js";
import { Labelled } from "./Labelled.jsx";

const CHOICES = [50, 100, 200, 500];

/**
 * The difference accepted at the till before the receipt is checked (C4).
 * @param {{settings: {getCheckoutTolerance: Function,
 *   setCheckoutTolerance: Function}}} props The settings repository.
 */
export function ToleranceSetting({ settings }) {
  const { t, i18n } = useTranslation();
  const texts = priceTexts(t, i18n.resolvedLanguage);
  const load = useCallback(() => settings.getCheckoutTolerance(), [settings]);
  const { value, loaded, error, run } = useResource(load);
  return (
    <>
      <Labelled label={t("checkout.tolerance")}>
        {(id) => (
          <select
            id={id}
            className={controls.input}
            value={loaded ? value : ""}
            onChange={(event) =>
              run(() =>
                settings.setCheckoutTolerance(Number(event.target.value)),
              )
            }
          >
            {CHOICES.map((choice) => (
              <option key={choice} value={choice}>
                {texts.money(choice)}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
    </>
  );
}
