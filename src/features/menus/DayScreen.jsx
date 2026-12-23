import { dateLimits, dateSettings } from "../../domain/menus/limits.js";
import { ForcedLimits } from "./LimitFields.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWeek } from "./useWeek.js";
import { BackLink } from "../../ui/components/BackLink.jsx";

/**
 * One date of a week: a free day takes the limits of Sunday (MEN-04), and
 * forced limits replace all others for its meals without their own
 * (MEN-05).
 * @param {{weeks: object, people: object, settings: object, monday: string,
 *   date: string}} props The repositories, the week and the date.
 */
export function DayScreen({ weeks, people, settings, monday, date }) {
  const { t, day } = useMenuTexts();
  const { value, error, run } = useWeek({ weeks, people, settings, monday });
  const week = value?.week;
  const set = (changes) => run(() => weeks.setDate(week.id, date, changes));
  const own = week && dateSettings(week, date);
  const inWeek = week?.slots.some((slot) => slot.date === date);
  return (
    <>
      <BackLink href={`#/menus/${monday}`}>{t("menus.backToWeek")}</BackLink>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {value && !inWeek && <h1>{t("menus.dayNotFound")}</h1>}
      {inWeek && (
        <>
          <h1>{day(date)}</h1>
          <label className={styles.tick}>
            <input
              type="checkbox"
              checked={own.free}
              onChange={() => set({ free: !own.free })}
            />
            {t("menus.freeDay")}
          </label>
          <ForcedLimits
            legend={t("menus.dateLimits")}
            forced={own.limits}
            applied={dateLimits(value.limits, week, date)}
            onChange={(change) =>
              set((saved) => ({ limits: change(saved.limits ?? null) }))
            }
          />
        </>
      )}
    </>
  );
}
