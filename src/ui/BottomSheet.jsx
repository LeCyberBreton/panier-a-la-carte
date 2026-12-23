import { useId, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "./components/IconAction.jsx";
import styles from "./BottomSheet.module.css";

/**
 * A panel at the bottom of the screen, above everything else. The browser keeps
 * the focus inside it, closes it with Escape and gives the focus back.
 * `closable` adds a cross beside the title; it takes the focus first, so that
 * no keyboard covers a sheet opened to be read.
 * @param {{title: string, onClose: () => void, closable?: boolean,
 *   children: import("react").ReactNode}} props
 */
export function BottomSheet({ title, onClose, closable = false, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const headingId = useId();

  // Closed while still on the page, so that the focus goes back where it was.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog.showModal) {
      dialog.showModal();
    } else {
      // Test environments without modal dialogs still show the content.
      dialog.setAttribute("open", "");
    }
    return () => dialog.close?.();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {closable && (
          <IconAction kind="close" label={t("ui.close")} onClick={onClose} />
        )}
      </div>
      {children}
    </dialog>
  );
}
