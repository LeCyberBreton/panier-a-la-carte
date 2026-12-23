import { useEffect, useMemo, useReducer } from "react";

import { useOnce } from "../../ui/useOnce.js";
import { INITIAL_IMPORT, importReducer } from "./importFlow.js";
import { createImportActions } from "./importActions.js";

/**
 * Holds the state of the import and the actions that move it forward.
 * @param {object} backup The backup repository.
 * @param {() => Promise<void>} onDataChanged Called after data was changed.
 * @param {(text: string) => object} [parse] Reads a file (a full backup by
 *   default). Must be stable.
 */
export function useImport(backup, onDataChanged, parse) {
  const [state, dispatch] = useReducer(importReducer, INITIAL_IMPORT);
  const actions = useMemo(
    () => createImportActions(backup, onDataChanged, dispatch, parse),
    [backup, onDataChanged, parse],
  );
  // Applied twice, an import would only be undone back to itself.
  const apply = useOnce(actions.apply);

  useEffect(() => {
    let current = true;
    const offer = (value) => current && dispatch({ type: "canUndo", value });
    // An undo that cannot be read is simply not offered.
    backup.canUndo().then(offer, () => offer(false));
    return () => {
      current = false;
    };
  }, [backup]);

  return {
    state,
    ...actions,
    apply,
    setMode: (mode) => dispatch({ type: "mode", mode }),
    cancel: () => dispatch({ type: "reset" }),
  };
}
