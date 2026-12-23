import { useCallback, useId, useState } from "react";

import { DAYS } from "../../domain/menus/dates.js";
import { TickGroup } from "../household/CriteriaFields.jsx";
import { useResource } from "../shopping/useResource.js";
import { Minutes } from "./LimitFields.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { BackLink } from "../../ui/components/BackLink.jsx";

// Gives other days the limits of one day (MEN-03).
function CopyDay({ onCopy }) {
  const { t } = useMenuTexts();
  const [from, setFrom] = useState("monday");
  const [to, setTo] = useState([]);
  const id = useId();
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.copy")}</legend>
      <label htmlFor={id}>{t("menus.copyFrom")}</label>
      <select
        id={id}
        className={styles.field}
        value={from}
        onChange={(event) => setFrom(event.target.value)}
      >
        {DAYS.map((day) => (
          <option key={day} value={day}>
            {t(`menus.day.${day}`)}
          </option>
        ))}
      </select>
      <TickGroup
        legend={t("menus.copyTo")}
        codes={DAYS.filter((day) => day !== from)}
        chosen={to}
        label={(day) => t(`menus.day.${day}`)}
        onChange={setTo}
      />
      <button
        type="button"
        className={styles.button}
        disabled={to.length === 0}
        onClick={() => onCopy(from, to).then(() => setTo([]))}
      >
        {t("menus.copyAction")}
      </button>
    </fieldset>
  );
}

/**
 * The time limits of each day of the week: preparation and cooking, each in
 * minutes or with no limit (MEN-01 to MEN-03). Rest is shown, never limited.
 * @param {{settings: object}} props The settings repository.
 */
export function TimesScreen({ settings }) {
  const { t } = useMenuTexts();
  const load = useCallback(() => settings.getDayLimits(), [settings]);
  const { value: limits, error, run } = useResource(load);
  const set = (day, changes) =>
    run(() => settings.setDayLimits([day], changes));
  const copy = (from, days) => run(() => settings.copyDayLimits(from, days));
  return (
    <>
      <BackLink href="#/menus">{t("menus.backToWeek")}</BackLink>
      <h1>{t("menus.times")}</h1>
      <p>{t("menus.timesIntro")}</p>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {limits &&
        DAYS.map((day) => (
          <fieldset key={day} className={styles.group}>
            <legend>{t(`menus.day.${day}`)}</legend>
            <div className={styles.pair}>
              <Minutes
                label={t("menus.prep")}
                value={limits[day].prep}
                onChange={(prep) => set(day, { prep })}
              />
              <Minutes
                label={t("menus.cook")}
                value={limits[day].cook}
                onChange={(cook) => set(day, { cook })}
              />
            </div>
          </fieldset>
        ))}
      {limits && <CopyDay onCopy={copy} />}
    </>
  );
}
