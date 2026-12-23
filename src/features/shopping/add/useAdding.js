import { useRef, useState } from "react";

import { createAddActions } from "./addActions.js";

/**
 * Adds items one action after the other: quick touches of a drawing are all
 * counted, each from what the one before left on the list.
 * @param {{shopping: object, listId: string, storeId: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} options The
 *   repositories, the list, the store, and how to change the data.
 * @returns {{last: {added: object[], undo: Function}|null,
 *   touch: (item: object) => Promise<boolean>,
 *   addAll: (contents: object[]) => Promise<boolean>,
 *   undo: () => Promise<boolean>}} What was added last, and what can be done;
 *   each action tells whether it was kept.
 */
export function useAdding({ shopping, listId, storeId, run }) {
  const [last, setLast] = useState(null);
  const queueRef = useRef(Promise.resolve());
  const actions = createAddActions(shopping, listId, storeId);

  const inTurn = (work) => {
    const turn = queueRef.current.then(async () => {
      let done = null;
      const kept = await run(async () => {
        done = await work();
      });
      if (kept) {
        setLast(done);
      }
      return kept;
    });
    queueRef.current = turn;
    return turn;
  };

  return {
    last,
    touch: (item) => inTurn(() => actions.touch(item)),
    addAll: (contents) => inTurn(() => actions.addAll(contents)),
    undo: () =>
      inTurn(async () => {
        await last.undo();
        return null;
      }),
  };
}
