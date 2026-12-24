import { useState } from "react";

import { useWakeLock } from "../../shopping/inStore/useWakeLock.js";

/**
 * The two choices of the cooking mode, kept for the next recipe: the screen
 * stays on, and each step is read aloud. A refused saving changes nothing
 * for the recipe being cooked.
 * @param {{awake: boolean, aloud: boolean}} saved The choices kept.
 * @param {object|null} settings The settings repository, if storage works.
 * @returns {{awake: object, aloud: {on: boolean,
 *   setOn: (on: boolean) => void}}} The choices, and how to change them.
 */
export function useChoices(saved, settings) {
  const awake = useWakeLock(saved.awake);
  const [aloud, setAloud] = useState(saved.aloud);
  return {
    awake: {
      ...awake,
      setOn: (on) => {
        awake.setOn(on);
        settings?.setCookingAwake(on).catch(() => {});
      },
    },
    aloud: {
      on: aloud,
      setOn: (on) => {
        setAloud(on);
        settings?.setCookingAloud(on).catch(() => {});
      },
    },
  };
}
