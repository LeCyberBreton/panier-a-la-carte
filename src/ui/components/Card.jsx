import { Icon } from "../Icon.jsx";
import { ChevronRight } from "../icons/index.js";
import styles from "./Card.module.css";

/**
 * A card of the theme, to group what belongs together (DSG-06, LIS-01).
 * @param {{as?: import("react").ElementType, className?: string,
 *   children: import("react").ReactNode}} props The element to use, a
 *   section or a list item for instance, and its content.
 */
export function Card({ as: Element = "div", className, children, ...rest }) {
  const classes = [styles.card, className].filter(Boolean).join(" ");
  return (
    <Element className={classes} data-card="" {...rest}>
      {children}
    </Element>
  );
}

/**
 * A card that leads to another screen, with its icon and an arrow, and a
 * line that says what is there when it is not plain from its name.
 * @param {{href: string, icon?: import("react").ElementType, detail?: string,
 *   children: import("react").ReactNode}} props Where it leads, its text and
 *   the props of a link.
 */
export function LinkCard({ href, icon, detail, children, ...rest }) {
  return (
    <a className={`${styles.card} ${styles.link}`} href={href} {...rest}>
      {icon && (
        <span className={styles.icon}>
          <Icon glyph={icon} />
        </span>
      )}
      <span className={styles.text}>
        {children}
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      <Icon glyph={ChevronRight} />
    </a>
  );
}
