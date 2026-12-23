import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "../Icon.jsx";
import { ChevronDown, Plus } from "../icons/index.js";
import styles from "./AddPanel.module.css";

/**
 * The way to add something to a list, folded under one wide dashed button,
 * "Add an item" for instance, so that the list comes first; open at once
 * when the list is empty (DSG-06). Open, the button becomes the heading of
 * the fields, with "Hide" beside it: one way to add, not two (P11).
 * @param {{title: string, open: boolean, icon?: import("react").ElementType,
 *   children: import("react").ReactNode}} props Its title, whether it starts
 *   open, its icon, and the fields to add with.
 */
export function AddPanel({ title, open: openAtFirst, icon = Plus, children }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(openAtFirst);
  return (
    <details
      className={styles.add}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className={open ? styles.heading : styles.button}>
        <Icon glyph={icon} />
        <span className={styles.title}>{title}</span>
        {open && (
          <span className={styles.hide} aria-hidden="true">
            {t("ui.foldClose")}
            <Icon glyph={ChevronDown} />
          </span>
        )}
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
