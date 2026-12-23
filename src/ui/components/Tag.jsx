import { Icon } from "../Icon.jsx";
import styles from "./Tag.module.css";

/**
 * A short label on a chip (DSG-06). The tone colours the icon only: the
 * text keeps the colour that reads best, and says the same thing (ACC-03).
 * @param {{icon?: import("react").ElementType,
 *   tone?: "neutral"|"ok"|"warn"|"danger",
 *   children: import("react").ReactNode}} props
 */
export function Tag({ icon, tone = "neutral", children }) {
  return (
    <span className={`${styles.tag} ${styles[tone]}`}>
      {icon && <Icon glyph={icon} />}
      {children}
    </span>
  );
}
