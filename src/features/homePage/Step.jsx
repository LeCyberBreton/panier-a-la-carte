import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { Check, ChevronRight } from "../../ui/icons/index.js";
import styles from "./Home.module.css";

// The number of a step, or a tick once it is done: a shape and a name, never
// the colour alone (ACC-03).
function Mark({ state, number }) {
  const { t } = useTranslation();
  return state === "done" ? (
    <span
      className={`${styles.mark} ${styles.done}`}
      role="img"
      aria-label={t("home.done")}
    >
      <Icon glyph={Check} />
    </span>
  ) : (
    <span className={`${styles.mark} ${styles[state]}`}>{number}</span>
  );
}

/**
 * One of the three steps of a week: done, with the way to see it; the next
 * one, with its button; or a later one, in grey (A13).
 * @param {{number: number, name: string, state: "done"|"now"|"later",
 *   detail?: string|null, link?: {href: string, text: string,
 *   label: string}|null, children?: import("react").ReactNode}} props Its
 *   number, its name, where it stands, a few words about it, the way to see
 *   it, and its button.
 */
export function Step({ number, name, state, detail, link, children }) {
  return (
    <li
      className={styles.step}
      aria-current={state === "now" ? "step" : undefined}
    >
      <div className={styles.line}>
        <Mark state={state} number={number} />
        <div className={styles.words}>
          <h2 className={state === "later" ? styles.waiting : undefined}>
            {name}
          </h2>
          {detail && <span className={styles.detail}>{detail}</span>}
        </div>
        {link && (
          <a className={styles.see} href={link.href} aria-label={link.label}>
            {link.text}
            <Icon glyph={ChevronRight} />
          </a>
        )}
      </div>
      {children}
    </li>
  );
}
