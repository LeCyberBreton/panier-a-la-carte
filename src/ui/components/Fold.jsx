import { useTranslation } from "react-i18next";

import { Icon } from "../Icon.jsx";
import { ChevronDown } from "../icons/index.js";
import styles from "./Fold.module.css";
import { useFoldState } from "./foldMemory.js";

/**
 * A section of level 2 (LIS-01), in its card: its title is always shown,
 * with a one-line summary when there is one and the word "Show" (SIM-15);
 * what it holds opens on request. `forceOpen` holds it open for as long as
 * something needs to show what is inside, such as a guided tour. `remember`
 * names it, by screen, so that it stays open or closed from one visit to the
 * next (LIS-06).
 * @param {{title: string, summary?: string, level?: 2|3,
 *   forceOpen?: boolean, remember?: string,
 *   children: import("react").ReactNode}} props The title, its summary, its
 *   heading level, its name in the memory, and the content.
 */
export function Fold({
  title,
  summary,
  level = 2,
  forceOpen = false,
  remember,
  children,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useFoldState(remember);
  const Heading = `h${level}`;
  const shown = open || forceOpen;
  return (
    <details
      className={styles.fold}
      open={shown}
      onToggle={(event) => {
        if (!forceOpen) {
          setOpen(event.currentTarget.open);
        }
      }}
    >
      <summary className={styles.summary}>
        <span className={styles.head}>
          <Heading className={styles.title}>{title}</Heading>
          {summary && <span className={styles.line}>{summary}</span>}
        </span>
        {/* Said in a word for those who do not know the arrow (SIM-15); the
            browser already tells screen readers whether it is open. */}
        <span className={styles.word} aria-hidden="true">
          {t(shown ? "ui.foldClose" : "ui.foldOpen")}
          <Icon glyph={ChevronDown} />
        </span>
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
