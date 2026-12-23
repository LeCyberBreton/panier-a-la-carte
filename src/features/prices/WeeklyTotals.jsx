import { useState } from "react";
import { useTranslation } from "react-i18next";

import { weeklyTotals } from "../../domain/prices/weeklyTotals.js";
import { Button } from "../../ui/components/Button.jsx";
import { Tag } from "../../ui/components/Tag.jsx";
import { Info, TriangleAlert } from "../../ui/icons/index.js";
import styles from "./Catalogue.module.css";
import own from "./WeeklyTotals.module.css";
import { usePriceTexts } from "./usePriceTexts.js";

const STEP = 4;

// "7 décembre", with the year when it is not this one.
function weekDate(monday, language) {
  const date = new Date(`${monday}T12:00:00`);
  const year = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(language, {
    day: "numeric",
    month: "long",
    ...(year ? {} : { year: "numeric" }),
  });
}

// How the week compares with the one before, in words (PRX-30).
function changeText(change, texts, t) {
  if (change === 0) {
    return t("weekly.same");
  }
  const key = change > 0 ? "weekly.more" : "weekly.less";
  return t(key, { amount: texts.money(Math.abs(change)) });
}

function WeekRow({ week }) {
  const { t, texts } = usePriceTexts();
  const { i18n } = useTranslation();
  return (
    <li className={styles.line}>
      <span>
        {t("weekly.week", {
          date: weekDate(week.monday, i18n.resolvedLanguage),
        })}
        {week.change !== null && (
          <span className={styles.detail}>
            {changeText(week.change, texts, t)}
          </span>
        )}
        <span className={own.tags}>
          {week.notedCents > 0 && <Tag icon={Info}>{t("weekly.noted")}</Tag>}
          {week.missing > 0 && (
            <Tag icon={TriangleAlert} tone="warn">
              {t("weekly.partial", { count: week.missing })}
            </Tag>
          )}
        </span>
      </span>
      <strong className={styles.amount}>{texts.money(week.cents)}</strong>
    </li>
  );
}

/**
 * What was spent each week, in the store looked at or in all of them, the
 * latest weeks first (PRX-30 to PRX-33).
 * @param {{data: {checkouts: object[], items: object[], records: object[]},
 *   storeId: string|null}} props
 */
export function WeeklyTotals({ data, storeId }) {
  const { t } = usePriceTexts();
  const [count, setCount] = useState(STEP);
  const weeks = weeklyTotals(data, { storeId });
  return (
    <section aria-labelledby="weekly-totals">
      <h2 id="weekly-totals">{t("weekly.title")}</h2>
      {weeks.length === 0 ? (
        <p>{t(storeId ? "weekly.emptyStore" : "weekly.empty")}</p>
      ) : (
        <ul className={styles.list}>
          {weeks.slice(0, count).map((week) => (
            <WeekRow key={week.monday} week={week} />
          ))}
        </ul>
      )}
      {weeks.length > count && (
        <Button variant="quiet" onClick={() => setCount(count + STEP)}>
          {t("weekly.showMore")}
        </Button>
      )}
    </section>
  );
}
