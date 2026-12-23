import { useCallback, useLayoutEffect, useRef } from "react";

/** Longer than the time between the two taps of a double tap. */
export const DOUBLE_TAP_MS = 500;

/**
 * Makes an action deaf to a double tap: a call is ignored while the one before
 * is under way. Meant for what creates something, which a second tap would
 * create twice.
 * @param {(...args: unknown[]) => Promise<unknown>} action What a tap does.
 * @param {number} [pauseMs] How long it stays deaf once done: DOUBLE_TAP_MS
 *   when its button is still there afterwards, none when it leaves the screen.
 * @returns {(...args: unknown[]) => Promise<unknown>} The same action, which
 *   gives nothing when the call is ignored. Always the same function.
 */
export function useOnce(action, pauseMs = 0) {
  const actionRef = useRef(action);
  const openAtRef = useRef(0);

  // Before a tap can reach what was just shown: it acts on what is on screen.
  useLayoutEffect(() => {
    actionRef.current = action;
  });

  return useCallback(
    async (...args) => {
      if (performance.now() < openAtRef.current) {
        return undefined;
      }
      openAtRef.current = Infinity;
      try {
        return await actionRef.current(...args);
      } finally {
        openAtRef.current = performance.now() + pauseMs;
      }
    },
    [pauseMs],
  );
}
