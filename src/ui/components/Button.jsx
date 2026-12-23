import { Icon } from "../Icon.jsx";
import styles from "./Button.module.css";

/**
 * A button of the theme (DSG-06). "primary" for the main action of a screen,
 * "secondary" for the others, "quiet" for those that should not draw the eye,
 * "danger" for those that lose data. With an icon and no text, the label is
 * the name read aloud (DSG-13). A wide one takes the whole width, for the
 * main action of a screen (SIM-12); a compact one is a pill.
 * @param {{variant?: "primary"|"secondary"|"quiet"|"danger",
 *   icon?: import("react").ElementType, label?: string, wide?: boolean,
 *   compact?: boolean,
 *   type?: "button"|"submit", className?: string,
 *   children?: import("react").ReactNode}} props And the props of a button.
 */
export function Button({
  variant = "secondary",
  icon,
  label,
  wide = false,
  compact = false,
  type = "button",
  className,
  children,
  ...rest
}) {
  const classes = [
    styles.button,
    wide && styles.wide,
    compact && styles.compact,
    styles[variant],
    className,
  ];
  return (
    <button
      type={type === "submit" ? "submit" : "button"}
      className={classes.filter(Boolean).join(" ")}
      aria-label={children ? undefined : label}
      {...rest}
    >
      {icon && <Icon glyph={icon} />}
      {children}
    </button>
  );
}

/**
 * A link that looks like a button of the theme: it leads to another screen,
 * such as the in-store mode, and is the main action there (SIM-12). A
 * compact one is a pill, for the ways to a nearby screen.
 * @param {{href: string, variant?: "primary"|"secondary",
 *   icon?: import("react").ElementType,
 *   after?: import("react").ElementType, compact?: boolean,
 *   children: import("react").ReactNode}} props And the props of a link;
 *   `after` is an icon after the text, such as an arrow.
 */
export function ButtonLink({
  href,
  variant = "secondary",
  icon,
  after,
  compact = false,
  className,
  children,
  ...rest
}) {
  const size = compact ? styles.compact : styles.wide;
  const classes = [styles.button, size, styles[variant], className];
  return (
    <a href={href} className={classes.filter(Boolean).join(" ")} {...rest}>
      {icon && <Icon glyph={icon} />}
      {children}
      {after && <Icon glyph={after} />}
    </a>
  );
}
