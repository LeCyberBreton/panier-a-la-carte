import styles from "./Backdrop.module.css";

// The subjects that have a drawing, one per file of this folder.
const DRAWN = new Set([
  "shopping",
  "menus",
  "recipes",
  "household",
  "catalogue",
  "prices",
  "data",
  "checkout",
  "journal",
]);

/**
 * The illustrated background of a page (FND-01): a drawing of its subject,
 * in colour, behind the content and never in its way (C4).
 * @param {{page: string, level?: "normal"|"subtle"|"none"}} props The page,
 *   and how strong the background is (FND-05).
 */
export function Backdrop({ page, level = "subtle" }) {
  if (level === "none" || !DRAWN.has(page)) {
    return null;
  }
  return (
    <div
      aria-hidden="true"
      className={`${styles.backdrop} ${styles[page]} ${styles[level]}`}
    />
  );
}
