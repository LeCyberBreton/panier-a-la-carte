import { Icon } from "../Icon.jsx";
import { Sparkles } from "../icons/index.js";
import styles from "./Progress.module.css";

/**
 * How far a task has gone, said in words and shown by a bar (SIM-04): the
 * words carry the meaning, the bar only repeats it,
 * once something is done. When all is done, the
 * words light up with a short burst, none when the system asks for less
 * motion (C5, COL-05, ACC-07).
 * @param {{status: string, detail?: string, done: number, total: number,
 *   large?: boolean}} props What is left in words, the count in words, and
 *   the numbers of the bar.
 */
export function Progress({ status, detail, done, total, large = false }) {
  const share = total === 0 ? 0 : Math.round((100 * done) / total);
  const complete = total > 0 && done >= total;
  const classes = [styles.progress, large && styles.large];
  return (
    <div
      className={classes.filter(Boolean).join(" ")}
      data-complete={complete ? "" : undefined}
    >
      <div className={styles.words}>
        <strong className={styles.status}>
          {complete && <Icon glyph={Sparkles} />}
          {status}
        </strong>
        {detail && <span className={styles.detail}>{detail}</span>}
      </div>
      {done > 0 && (
        <div
          className={styles.track}
          role="progressbar"
          aria-label={status}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-valuetext={detail}
        >
          <div className={styles.bar} style={{ width: `${share}%` }} />
        </div>
      )}
    </div>
  );
}
