import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { useResource } from "../shopping/useResource.js";

/**
 * The one switch of the landmarks of the journal (J10, JRN-37): turned off,
 * the journal shows neither the landmarks nor the lines about them. The
 * entries stay. There are no counting settings: the rules are fixed and said
 * on the landmarks screen (J8).
 * @param {{settings: object}} props The settings repository.
 */
export function LandmarksSetting({ settings }) {
  const { t } = useTranslation();
  const load = useCallback(() => settings.getLandmarks(), [settings]);
  const { value, loaded, error, run } = useResource(load);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={loaded ? value : true}
          onChange={(event) =>
            run(() => settings.setLandmarks(event.target.checked))
          }
        />{" "}
        {t("household.landmarks.label")}
      </label>
      <p>{t("household.landmarks.note")}</p>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
    </>
  );
}
