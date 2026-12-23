import { Icon } from "../Icon.jsx";
import { ChevronLeft } from "../icons/index.js";
import styles from "./BackLink.module.css";

/**
 * The way back, named by where it leads (SIM-16).
 * @param {{href: string, children: import("react").ReactNode}} props Where it
 *   leads, and its name.
 */
export function BackLink({ href, children }) {
  return (
    <a className={styles.back} href={href}>
      <Icon glyph={ChevronLeft} />
      {children}
    </a>
  );
}
