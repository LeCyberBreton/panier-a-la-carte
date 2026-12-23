import { Minus, Plus } from "../icons/index.js";
import { Button } from "./Button.jsx";
import styles from "./Stepper.module.css";

/**
 * "−", a value said in words, "+": buttons of 60 px, easy to hit (SIM-03).
 * The value is announced as it changes.
 * @param {{children: import("react").ReactNode, lessLabel: string,
 *   moreLabel: string, onLess: () => void, onMore: () => void,
 *   atLeast?: boolean, atMost?: boolean}} props The value in words, the names
 *   read aloud of each button, what they do, and whether one has reached
 *   its end.
 */
export function Stepper({
  children,
  lessLabel,
  moreLabel,
  onLess,
  onMore,
  atLeast = false,
  atMost = false,
}) {
  return (
    <div className={styles.stepper}>
      <Button
        className={styles.step}
        icon={Minus}
        label={lessLabel}
        disabled={atLeast}
        onClick={onLess}
      />
      <output className={styles.value} aria-live="polite">
        {children}
      </output>
      <Button
        className={styles.step}
        icon={Plus}
        label={moreLabel}
        disabled={atMost}
        onClick={onMore}
      />
    </div>
  );
}
