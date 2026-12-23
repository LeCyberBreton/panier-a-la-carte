import { useId, useLayoutEffect, useRef } from "react";

import styles from "./BottomSheet.module.css";

/**
 * A panel at the bottom of the screen, above everything else. The browser keeps
 * the focus inside it, closes it with Escape and gives the focus back.
 * @param {{title: string, onClose: () => void,
 *   children: import("react").ReactNode}} props
 */
export function BottomSheet({ title, onClose, children }) {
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
      <h2 id={headingId} className={styles.title}>
        {title}
      </h2>
      {children}
    </dialog>
  );
}
