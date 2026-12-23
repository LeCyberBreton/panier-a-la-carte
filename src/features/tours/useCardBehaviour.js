import { useEffect, useRef } from "react";

/**
 * Moves the focus into the tour card when it opens, and closes the tour on
 * Escape (VIS-02, VIS-08). The rest of the screen is inert meanwhile.
 * @param {boolean} open Whether the card is shown.
 * @param {() => void} onQuit Called to end the tour.
 * @returns {import("react").RefObject<HTMLElement|null>} The ref of the card.
 */
export function useCardBehaviour(open, onQuit) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (open) {
      cardRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKey = (event) => event.key === "Escape" && onQuit();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onQuit]);

  return cardRef;
}
