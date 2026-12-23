import { useEffect, useRef } from "react";

import { useTour } from "./useTour.js";
import { useTourOffer } from "./useTourOffer.js";

/**
 * Runs the tour of a screen: marks it while it was not seen (VIS-10),
 * starts it from the "Help" button, and gives the focus back to that button
 * when the tour ends.
 * @param {object|null} repository The tour repository, or null without storage.
 * @param {{id: string, version: number, textKey: string}} screenTour The tour.
 * @param {{offered: boolean, settle: Function}} hint The message, once for
 *   the whole application, that says where the tours are (ALG-02).
 * @returns {{open: boolean, entryProps: object, cardProps: object}} What the
 *   screen needs to show the entry and the card, and to freeze itself.
 */
export function useScreenTour(repository, screenTour, hint) {
  const tour = useTour();
  const offer = useTourOffer(repository, screenTour);
  const launcherRef = useRef(null);
  const open = tour.active !== null;
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !open) {
      launcherRef.current?.focus();
    }
    wasOpenRef.current = open;
  }, [open]);

  // Starting a tour is seeing it, and finding where the tours are.
  const start = () => {
    offer.settle("seen");
    hint.settle("seen");
    tour.start(screenTour);
  };

  return {
    open,
    entryProps: {
      tour: screenTour,
      fresh: offer.offered,
      hint: hint.offered,
      onStart: start,
      onHintClose: () => hint.settle("seen"),
      launcherRef,
    },
    cardProps: {
      active: tour.active,
      onNext: tour.next,
      onPrevious: tour.previous,
      onQuit: tour.quit,
    },
  };
}
