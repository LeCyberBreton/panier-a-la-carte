import { Icon } from "../Icon.jsx";
import {
  BadgeCheck,
  Info,
  TriangleAlert,
  VerdictIncompatible,
} from "../icons/index.js";
import styles from "./Notice.module.css";

const ICONS = {
  info: Info,
  ok: BadgeCheck,
  warn: TriangleAlert,
  danger: VerdictIncompatible,
};

/**
 * A short message about what just happened, with an icon of its tone and,
 * when there is one, the button that goes with it (DSG-06, ERG-03). The
 * caller decides whether it is announced (role "status" or "alert").
 * @param {{tone?: "info"|"ok"|"warn"|"danger",
 *   children: import("react").ReactNode,
 *   action?: import("react").ReactNode}} props
 */
export function Notice({ tone = "info", children, action }) {
  return (
    <div className={`${styles.notice} ${styles[tone]}`}>
      <Icon glyph={ICONS[tone]} />
      <span className={styles.text}>{children}</span>
      {action}
    </div>
  );
}
