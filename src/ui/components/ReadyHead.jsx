import { Icon } from "../Icon.jsx";
import { Check } from "../icons/index.js";
import styles from "./ReadyHead.module.css";

/**
 * What has just been made, beside a large tick: "Menus ready!" (A14).
 * @param {{title: string, detail: string,
 *   as?: import("react").ElementType}} props What is ready, a few words about
 *   it, and the element of the title.
 */
export function ReadyHead({ title, detail, as: Title = "strong" }) {
  return (
    <div className={styles.head} role="status">
      <span className={styles.disc}>
        <Icon glyph={Check} />
      </span>
      <div className={styles.words}>
        <Title className={styles.title}>{title}</Title>
        <span className={styles.detail}>{detail}</span>
      </div>
    </div>
  );
}
