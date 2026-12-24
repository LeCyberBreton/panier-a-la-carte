import { useState } from "react";

import {
  NEW_SESSION,
  readSession,
  writeSession,
} from "../../../domain/recipes/cookingSession.js";

const keyOf = (recipeId) => `pac-cooking-${recipeId}`;

// Kept with the page only, for as long as it is open (STO-10). A browser that
// refuses to keep it loses nothing but the way back to the step.
function stored(action) {
  try {
    return action(sessionStorage);
  } catch {
    return null;
  }
}

/**
 * Where the cook is in a recipe, and the timers: found again when the phone
 * has closed the page, or after a look at another screen.
 * @param {{id: string, steps: string}} recipe The recipe.
 * @param {number} count How many steps it has.
 * @returns {{step: number, timers: object[], change: (changes: object) => void,
 *   clear: () => void}} The session, and how to change or forget it.
 */
export function useSession({ id, steps }, count) {
  const [session, setSession] = useState(() =>
    readSession(
      stored((store) => store.getItem(keyOf(id))),
      { steps, count, now: Date.now() },
    ),
  );
  const change = (changes) => {
    const next = { ...session, ...changes };
    const text = writeSession(next, { steps, now: Date.now() });
    stored((store) => store.setItem(keyOf(id), text));
    setSession(next);
  };
  const clear = () => {
    stored((store) => store.removeItem(keyOf(id)));
    setSession(NEW_SESSION);
  };
  return { ...session, change, clear };
}
