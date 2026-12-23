import { useEffect, useState } from "react";

import { mergePreview, readFile, readReceived } from "./receiveActions.js";
import { withTarget } from "./receiveFlow.js";

/**
 * The steps of receiving a list: read, preview, merge, undo (3.5).
 * @param {{readAll: Function, apply: Function, undoLast: Function,
 *   canUndo: Function}} backup The repository that reads, writes and undoes.
 */
export function useReceive(backup) {
  const [state, setState] = useState({ step: "idle" });
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    backup.canUndo().then(setCanUndo, () => setCanUndo(false));
  }, [backup]);

  const run = (job) => async (input) => setState(await job(backup, input));
  const merge = async () => {
    const next = await mergePreview(backup, state);
    setState(next);
    setCanUndo(next.step === "done" || canUndo);
  };
  const undo = async () => {
    try {
      await backup.undoLast();
      setState({ step: "undone" });
      setCanUndo(false);
    } catch {
      setState({ step: "error", error: { code: "undoFailed" } });
    }
  };

  return {
    state,
    canUndo,
    check: run(readReceived),
    checkFile: run(readFile),
    merge,
    undo,
    update: (change) =>
      setState((now) =>
        "targetKey" in change
          ? withTarget(now, change.targetKey)
          : { ...now, ...change },
      ),
    reset: () => setState({ step: "idle" }),
  };
}
