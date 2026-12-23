import { useTranslation } from "react-i18next";

import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Check, Plus } from "../../../ui/icons/index.js";
import styles from "./End.module.css";

/**
 * The whole screen once the last item is ticked: it is over, and what to do
 * next (SIM-04, C5). Nothing to fill in.
 * @param {{count: number, totalLine: import("react").ReactNode,
 *   onPaid: () => void, onForgotten: () => void,
 *   children: import("react").ReactNode}} props How many items are in the
 *   basket, what they cost if known, what ends the trip, what goes back to it, and the last change.
 */
export function AllTaken({ count, totalLine, onPaid, onForgotten, children }) {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.all} role="status">
        <span className={styles.disc}>
          <Icon glyph={Check} />
        </span>
        <h1 className={styles.big}>{t("inStore.allDone")}</h1>
        <p className={styles.next}>
          {t("inStore.inBasketCount", { count })}
          <strong>{t("inStore.toTill")}</strong>
        </p>
        {totalLine}
      </div>
      <div className={styles.dock}>
        {children}
        <Button variant="primary" wide icon={Check} onClick={() => onPaid()}>
          {t("inStore.paid")}
        </Button>
        <Button wide icon={Plus} onClick={onForgotten}>
          {t("inStore.forgotten")}
        </Button>
      </div>
    </>
  );
}
