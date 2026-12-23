import styles from "./Lead.module.css";

/**
 * The sentence under the title that says what a page is for (SIM-10).
 * @param {{children: import("react").ReactNode}} props The sentence.
 */
export function Lead({ children }) {
  return <p className={styles.lead}>{children}</p>;
}
