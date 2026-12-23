import { createContext, use, useState } from "react";

/**
 * What the sections remember: which are open, and a way to change it. It is
 * given once for the whole application (LIS-06); without it, a section only
 * remembers while it is on screen.
 * @type {import("react").Context<{isOpen: (id: string) => boolean,
 *   set: (id: string, open: boolean) => void}|null>}
 */
export const FoldMemoryContext = createContext(null);

/**
 * Whether a section is open, and a way to change it: in the memory of the
 * application when it has a name, otherwise in the section alone.
 * @param {string|undefined} remember The name of the section, by screen.
 * @returns {[boolean, (open: boolean) => void]} The state and its setter.
 */
export function useFoldState(remember) {
  const memory = use(FoldMemoryContext);
  const [own, setOwn] = useState(false);
  if (remember && memory) {
    return [memory.isOpen(remember), (on) => memory.set(remember, on)];
  }
  return [own, setOwn];
}
