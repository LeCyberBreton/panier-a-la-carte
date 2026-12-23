import { useEffect } from "react";

const MARK = "data-tour-active";

/**
 * Outlines the control a step is about, and brings it into view. Nothing
 * happens for a step without a target, or whose target is not on screen.
 * @param {string|null|undefined} target The value of the data-tour attribute.
 */
export function useStepHighlight(target) {
  useEffect(() => {
    const element = target && document.querySelector(`[data-tour="${target}"]`);
    if (!element) {
      return undefined;
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.setAttribute(MARK, "true");
    element.scrollIntoView({
      block: "start",
      behavior: calm ? "auto" : "smooth",
    });
    return () => element.removeAttribute(MARK);
  }, [target]);
}
