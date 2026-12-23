import { useTranslation } from "react-i18next";

import { Progress } from "../../../ui/components/Progress.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { X } from "../../../ui/icons/index.js";
import parts from "./Parts.module.css";
import styles from "./InStore.module.css";
import { TripTotal } from "./TripTotal.jsx";

/**
 * Stays at the top, kept short (P1): the way out, where one is and the
 * menu on one line; how much is left in big words with a bar (CRS-32,
 * SIM-04); what was spent, once a price is known (PRX-01, P5); and, until
 * the first tick only, the sentence that says what to do (SIM-10, P3).
 * @param {{listId: string, title: string, remaining: number, dealt: number,
 *   total: {cents: number, missing: number, estimated: number},
 *   showTotal: boolean, menu: import("react").ReactNode}} props What is
 *   left, what was dealt with (not found included), the total and whether
 *   to show it, and the menu of the trip.
 */
export function InStoreHeader(props) {
  const { listId, title, remaining, dealt, total, showTotal, menu } = props;
  const { t } = useTranslation();
  return (
    <header className={styles.header}>
      <div className={styles.line}>
        <a
          className={styles.quit}
          href={`#/shopping/${listId}`}
          aria-label={t("inStore.quit")}
          title={t("inStore.quit")}
        >
          <Icon glyph={X} />
        </a>
        <h1 className={styles.title}>{title}</h1>
        {menu}
      </div>
      {remaining + dealt > 0 && (
        <Progress
          large
          status={
            remaining === 0
              ? t("inStore.allDone")
              : t("inStore.left", { count: remaining })
          }
          done={dealt}
          total={remaining + dealt}
        />
      )}
      {showTotal && <TripTotal total={total} />}
      {remaining > 0 && dealt === 0 && (
        <p className={parts.hint}>{t("inStore.hint")}</p>
      )}
    </header>
  );
}
