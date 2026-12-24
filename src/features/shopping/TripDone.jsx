import { useTranslation } from "react-i18next";

import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Card } from "../../ui/components/Card.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { Check } from "../../ui/icons/index.js";
import { NoteTotal } from "../checkout/NoteTotal.jsx";
import { usePriceTexts } from "../prices/usePriceTexts.js";
import { PathNews } from "./PathNews.jsx";
import styles from "./TripDone.module.css";

// What the amount paid says: only a difference is worth a word (C4).
function Difference({ verdict }) {
  const { t } = useTranslation();
  const { texts } = usePriceTexts();
  if (verdict?.verdict !== "check") {
    return null;
  }
  const { difference } = verdict;
  const amount = texts.money(Math.abs(difference));
  const key = difference > 0 ? "shopping.paidMore" : "shopping.paidLess";
  return <Notice tone="warn">{t(key, { amount })}</Notice>;
}

/**
 * "Shopping done!", once back from a store: how many items, what was
 * kept for next time, and the way back (UX-02). The total paid can be noted,
 * and its receipt checked, or left alone.
 * @param {{done: {listId: string, storeId: string|null, count: number,
 *   created: object|null, checkout: object|null, verdict: object|null,
 *   pathNews?: boolean},
 *   shopping: object, onUndo?: (() => void)|null}} props The trip that has ended, the
 *   repositories, and what undoes its end, for as long as it can be.
 */
export function TripDone({ done, shopping, onUndo }) {
  const { t } = useTranslation();
  const { listId, storeId, count, created, checkout, verdict, pathNews } = done;
  return (
    <Card>
      <div className={styles.head} role="status">
        <span className={styles.disc}>
          <Icon glyph={Check} />
        </span>
        <div className={styles.words}>
          <strong className={styles.title}>{t("shopping.tripDone")}</strong>
          {count > 0 && <span>{t("shopping.count", { count })}</span>}
          {created && (
            <span>{t("shopping.tripKept", { name: created.name })}</span>
          )}
        </div>
      </div>
      {pathNews && <PathNews stores={shopping.stores} storeId={storeId} />}
      <Difference verdict={verdict} />
      <div className={styles.actions}>
        {checkout ? (
          <ButtonLink
            compact
            href={`#/shopping/${listId}/receipt/${checkout.id}`}
          >
            {t("checkout.checkReceipt")}
          </ButtonLink>
        ) : (
          <NoteTotal {...{ shopping, listId, storeId }} />
        )}
        {onUndo && (
          <Button variant="quiet" onClick={onUndo}>
            {t("inStore.undo")}
          </Button>
        )}
      </div>
    </Card>
  );
}
