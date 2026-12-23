import styles from "./Dock.module.css";

/**
 * The main action of a screen, held at the bottom above the navigation bar,
 * within reach of the thumb (SIM-12). Placed last on the screen, it stays in
 * sight while the content scrolls behind it.
 * @param {{children: import("react").ReactNode}} props The action, a button
 *   or a link of the whole width.
 */
export function Dock({ children }) {
  return <div className={styles.dock}>{children}</div>;
}
