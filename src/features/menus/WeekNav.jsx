import { addDays } from "../../domain/menus/dates.js";
import { IconAction } from "../../ui/components/IconAction.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * The days of the week on one line, between the arrows to the week before
 * and the week after, named (SIM-13, P10).
 * @param {{monday: string}} props The Monday of the week on show.
 */
export function WeekNav({ monday }) {
  const { t, range } = useMenuTexts();
  return (
    <nav className={styles.nav} aria-label={t("menus.weeks")}>
      <IconAction
        kind="previous"
        label={t("menus.previous")}
        href={`#/menus/${addDays(monday, -7)}`}
      />
      <p className={styles.range}>{range(monday, addDays(monday, 6))}</p>
      <IconAction
        kind="next"
        label={t("menus.next")}
        href={`#/menus/${addDays(monday, 7)}`}
      />
    </nav>
  );
}
