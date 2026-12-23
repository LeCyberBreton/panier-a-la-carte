import { Icon } from "../Icon.jsx";
import styles from "./EmptyState.module.css";

/**
 * What a screen says while it has nothing to show, and the way to start
 * (DSG-06, UX-04).
 * @param {{icon: import("react").ElementType, children: import("react").ReactNode,
 *   action?: import("react").ReactNode}} props Its icon, its text, and a
 *   button to start with.
 */
export function EmptyState({ icon, children, action }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>
        <Icon glyph={icon} />
      </span>
      <p className={styles.text}>{children}</p>
      {action}
    </div>
  );
}
