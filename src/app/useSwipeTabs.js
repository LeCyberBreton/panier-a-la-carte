import { useEffect, useState } from "react";

import { TABS } from "./route.js";
import { isTabRoot, swipeTarget } from "./swipe.js";

// Where a swipe is not ours: fields, sheets, and anything marked to keep it.
const KEEP =
  "input, textarea, select, [contenteditable], dialog, [data-no-swipe]";

// An element that scrolls sideways keeps the gesture for itself, such as the
// bottom bar when the text is enlarged.
function scrollsAcross(element) {
  for (let node = element; node instanceof Element; node = node.parentElement) {
    const { overflowX } = getComputedStyle(node);
    const scrolls = overflowX === "auto" || overflowX === "scroll";
    if (scrolls && node.scrollWidth > node.clientWidth) {
      return true;
    }
  }
  return false;
}

const ours = (event) =>
  event.touches.length === 1 &&
  !event.target.closest?.(KEEP) &&
  !scrollsAcross(event.target) &&
  !document.querySelector("dialog[open]");

/**
 * Changing page by swiping across the first screen of a page, as well as by
 * the bottom bar (UX-08): towards the left, the next page; towards the
 * right, the one before. The bar stays the way that always works.
 * @param {{page: string, enabled: boolean}} options The entry of the bar on show, and
 *   whether swiping is allowed: not during a tour nor in the store.
 * @returns {{direction: "next"|"previous"|null, count: number}} Which way
 *   the last swipe went, for the screen to slide in from that side, and how
 *   many swipes so far, to play it again each time.
 */
export function useSwipeTabs({ page, enabled }) {
  const [swipe, setSwipe] = useState({ direction: null, count: 0 });
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let start = null;
    const onStart = (event) => {
      const touch = event.touches[0];
      start = ours(event) ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onEnd = (event) => {
      const touch = event.changedTouches[0];
      if (!start || !touch || !isTabRoot(window.location.hash)) return;
      const gesture = {
        startX: start.x,
        dx: touch.clientX - start.x,
        dy: touch.clientY - start.y,
        width: window.innerWidth,
      };
      const target = swipeTarget(gesture, page);
      start = null;
      if (target) {
        const next = TABS.indexOf(target) > TABS.indexOf(page);
        setSwipe(({ count }) => ({
          direction: next ? "next" : "previous",
          count: count + 1,
        }));
        window.location.hash = `#/${target}`;
      }
    };
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchend", onEnd);
    };
  }, [page, enabled]);
  return swipe;
}
