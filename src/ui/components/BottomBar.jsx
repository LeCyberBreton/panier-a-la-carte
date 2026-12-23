import { useEffect, useRef } from "react";

import { Icon } from "../Icon.jsx";
import styles from "./BottomBar.module.css";

// The colours of a tab, from colours.css (C6).
const toneOf = (tone) => ({
  "--tab": `var(--color-tab-${tone})`,
  "--tab-ink": `var(--color-tab-${tone}-ink)`,
});

/**
 * The barRef at the bottom of the screen, within reach of the thumb (UX-01,
 * DSG-06): an icon and a word for each entry; the current one is marked by
 * its chip, its colour and its weight, never by colour alone (ACC-03). Each
 * entry may have its own colour, named by its tone (C6, COL-06).
 * @param {{label: string, inert?: boolean,
 *   items: {href: string, text: string, icon: import("react").ElementType,
 *     tone?: string, current: boolean}[]}} props
 */
export function BottomBar({ label, inert, items }) {
  const barRef = useRef(null);
  // With enlarged text the bar scrolls: keep the current entry in view.
  useEffect(() => {
    barRef.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView?.({ inline: "center", block: "nearest" });
  });
  return (
    <nav ref={barRef} className={styles.bar} aria-label={label} inert={inert}>
      {items.map(({ href, text, icon, tone, current }) => (
        <a
          key={href}
          className={styles.link}
          href={href}
          style={tone ? toneOf(tone) : undefined}
          aria-current={current ? "page" : undefined}
        >
          <Icon glyph={icon} />
          <span>{text}</span>
        </a>
      ))}
    </nav>
  );
}
