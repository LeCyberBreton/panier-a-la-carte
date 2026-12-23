import { useReducer } from "react";

import { goNext, goPrevious, startTour } from "../../domain/tour/tourFlow.js";

function reducer(position, action) {
  switch (action.type) {
    case "start":
      return startTour(action.tour);
    case "next":
      return position && goNext(position);
    case "previous":
      return position && goPrevious(position);
    case "quit":
      return null;
    default:
      return position;
  }
}

/**
 * Holds the position in the tour that is running, if any.
 * @returns {{active: {tour: object, index: number}|null,
 *   start: (tour: object) => void, next: () => void,
 *   previous: () => void, quit: () => void}} The position and its actions.
 */
export function useTour() {
  const [active, dispatch] = useReducer(reducer, null);
  return {
    active,
    start: (tour) => dispatch({ type: "start", tour }),
    next: () => dispatch({ type: "next" }),
    previous: () => dispatch({ type: "previous" }),
    quit: () => dispatch({ type: "quit" }),
  };
}
