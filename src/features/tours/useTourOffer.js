import { useCallback, useEffect, useRef, useState } from "react";

import { shouldOffer } from "../../domain/tour/tourFlow.js";

/**
 * Tells whether a tour was not seen yet in its current version, and remembers
 * the answer.
 * @param {{get: Function, remember: Function}|null} repository Where the
 *   answers are kept; null when the storage cannot be used, so that nothing is
 *   marked that could not be remembered.
 * @param {{id: string, version: number}} tour The tour.
 * @returns {{offered: boolean, settle: (state: "seen"|"declined") => void}}
 */
export function useTourOffer(repository, tour) {
  const [offered, setOffered] = useState(false);
  // An answer given before the record was read wins over that record.
  const settledRef = useRef(false);

  useEffect(() => {
    if (!repository) {
      return undefined;
    }
    // What is read after the screen is gone has nowhere to show.
    let current = true;
    const show = (offer) => current && setOffered(offer);
    // A tour whose answer cannot be read is simply not offered.
    repository.get(tour.id).then(
      (record) =>
        show(!settledRef.current && shouldOffer(record, tour.version)),
      () => show(false),
    );
    return () => {
      current = false;
    };
  }, [repository, tour]);

  const settle = useCallback(
    (state) => {
      settledRef.current = true;
      setOffered(false);
      // If the answer cannot be saved, the mark may come back at the next
      // opening: that costs the user nothing.
      repository?.remember(tour.id, state, tour.version).catch(() => {});
    },
    [repository, tour],
  );

  return { offered, settle };
}
