import { useLayoutEffect, useRef } from "react";

/**
 * Opens a dialog above everything else for as long as it is on the page. The
 * browser keeps the focus inside it. It is closed while still on the page, so
 * that the focus goes back where it was.
 * @returns {import("react").RefObject<HTMLDialogElement>} For the dialog.
 */
export function useModal() {
  const ref = useRef(null);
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
  return ref;
}
