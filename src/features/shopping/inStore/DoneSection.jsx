import { useTranslation } from "react-i18next";

import styles from "./InStore.module.css";
import { Icon } from "../../../ui/Icon.jsx";
import { Check, X } from "../../../ui/icons/index.js";

// A word in the heading and an icon in the box: never colour alone (ACC-03).
const KINDS = {
  taken: { sign: Check, action: "uncheck", box: styles.done },
  notFound: { sign: X, action: "restore", box: styles.box },
};

/**
 * Items dealt with, moved below the others (CRS-31). Touching the box puts an
 * item back among those to take.
 * @param {{name: "taken"|"notFound", items: object[],
 *   onPutBack: (item: object) => void,
 *   detail?: (item: object) => import("react").ReactNode}} props What to
 *   show under each item.
 */
export function DoneSection({ name, items, onPutBack, detail }) {
  const { t } = useTranslation();
  const { sign, action, box } = KINDS[name];
  if (items.length === 0) {
    return null;
  }
  const title = t(`inStore.${name}`, { total: items.length });
  return (
    <section aria-label={title}>
      <div className={styles.aisle}>
        <h2 className={styles.heading}>{title}</h2>
      </div>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <button
              type="button"
              className={box}
              aria-label={t(`inStore.${action}`, { name: item.label })}
              onClick={() => onPutBack(item)}
            >
              <Icon glyph={sign} />
            </button>
            <span className={styles.name}>
              <span className={name === "taken" ? styles.struck : undefined}>
                {item.label}
              </span>
              {item.replacement && (
                <span className={styles.detail}>
                  {t("status.replaced", { name: item.replacement })}
                </span>
              )}
              {detail?.(item)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
