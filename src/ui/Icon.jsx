import styles from "./Icon.module.css";

/**
 * Shows an icon, at the size and stroke of the theme (DSG-10). An icon next
 * to a word is hidden from screen readers; an icon alone gives its own name
 * (DSG-13, ACC-05), unless the button around it already has one.
 * @param {{glyph: import("react").ElementType, label?: string,
 *   filled?: boolean}} props The icon from src/ui/icons, its name when
 *   nothing else says it, and whether to fill it (a pressed star, say).
 */
export function Icon({ glyph: Glyph, label, filled = false }) {
  const named = Boolean(label);
  return (
    <Glyph
      className={filled ? `${styles.icon} ${styles.filled}` : styles.icon}
      role={named ? "img" : undefined}
      aria-label={named ? label : undefined}
      aria-hidden={named ? undefined : "true"}
      focusable="false"
    />
  );
}
