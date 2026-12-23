import { useTranslation } from "react-i18next";

import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Check, Euro, Undo2 } from "../../../ui/icons/index.js";
import styles from "./LastChange.module.css";

// What the sheet of a missing item did is said in words. A tick shows the
// name alone, next to its icon.
const UNDO_TEXTS = { notFound: "undoNotFound", replaced: "undoReplaced" };

/**
 * One quiet line about the last item dealt with, never a window: a way back
 * (CRS-31) and, for an item bought without a price, a way to note it
 * (REF-16). It can be left alone: the next tick takes its place.
 * @param {{last: {item: object, status: string}|null, onUndo: () => void,
 *   onPrice: (() => void)|null}} props The last change, and what notes its
 *   price; nothing when there is no price to note.
 */
export function LastChange({ last, onUndo, onPrice }) {
  const { t } = useTranslation();
  const name = last?.item.label;
  const said = UNDO_TEXTS[last?.status];
  return (
    <div role="status">
      {last && (
        <div className={styles.line}>
          <span className={styles.name}>
            {!said && <Icon glyph={Check} label={t("inStore.inBasket")} />}
            {said ? t(`inStore.${said}`, { name }) : name}
          </span>
          {onPrice && (
            <Button
              compact
              icon={Euro}
              aria-label={t("inStore.priceFor", { name })}
              onClick={onPrice}
            >
              {t("inStore.price")}
            </Button>
          )}
          <Button variant="quiet" icon={Undo2} onClick={onUndo}>
            {t("inStore.undo")}
          </Button>
        </div>
      )}
    </div>
  );
}
