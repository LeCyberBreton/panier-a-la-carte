import { useTranslation } from "react-i18next";

import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Check, Undo2 } from "../../../ui/icons/index.js";
import { Quantity } from "../Quantity.jsx";
import styles from "./Add.module.css";

/**
 * What was just added, and the way back (UX-02). It can be left alone: the
 * next item takes its place.
 * @param {{added: object[], onUndo: () => void}} props The items.
 */
export function LastAdded({ added, onUndo }) {
  const { t } = useTranslation();
  const [first] = added;
  return (
    <div className={styles.last}>
      <span className={styles.lastName}>
        <Icon glyph={Check} label={t("shopping.added")} />
        <span>
          {added.length > 1 ? (
            t("shopping.count", { count: added.length })
          ) : (
            <>
              {first.label} <Quantity item={first} />
            </>
          )}
        </span>
      </span>
      <Button variant="quiet" icon={Undo2} onClick={onUndo}>
        {t("inStore.undo")}
      </Button>
    </div>
  );
}
