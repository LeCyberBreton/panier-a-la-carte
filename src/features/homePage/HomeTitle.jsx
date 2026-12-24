import { useTranslation } from "react-i18next";

import { addDays, mondayOf } from "../../domain/menus/dates.js";
import { today } from "../../domain/menus/today.js";
import { Lead } from "../../ui/components/Lead.jsx";
import { useMenuTexts } from "../menus/useMenuTexts.js";
import styles from "./Home.module.css";

/**
 * Which week the home page is about, and its days.
 * @param {{monday?: string|null, ahead?: boolean}} props Its Monday, this
 *   week when it is not known, and whether it is the week after.
 */
export function HomeTitle({ monday, ahead = false }) {
  const { t } = useTranslation();
  const { range } = useMenuTexts();
  const start = monday ?? mondayOf(today());
  return (
    <>
      <h1 className={styles.title}>
        {t(ahead ? "home.nextWeek" : "home.thisWeek")}
      </h1>
      <Lead>{range(start, addDays(start, 6))}</Lead>
    </>
  );
}
