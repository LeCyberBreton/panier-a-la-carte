import { useEffect, useState } from "react";

import { useOnce } from "../../../ui/useOnce.js";
import {
  mergePreview,
  readCodes,
  readFile,
  readReceived,
} from "./receiveActions.js";
import { withTarget } from "./receiveFlow.js";

// Whether the last merge can be undone, and the way to say it changed.
function useCanUndo(backup) {
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    let current = true;
    const offer = (value) => current && setCanUndo(value);
    backup.canUndo().then(offer, () => offer(false));
    return () => {
      current = false;
    };
  }, [backup]);

  return [canUndo, setCanUndo];
}

/**
 * The steps of receiving a list: read, preview, merge, undo (3.5).
 * @param {{readAll: Function, apply: Function, undoLast: Function,
 *   canUndo: Function}} backup The repository that reads, writes and undoes.
 */
export function useReceive(backup) {
  const [state, setState] = useState({ step: "idle" });
  const [canUndo, setCanUndo] = useCanUndo(backup);

  const run = (job) => async (input) => setState(await job(backup, input));
  const merge = useOnce(async () => {
    const next = await mergePreview(backup, state);
    setState(next);
    setCanUndo(next.step === "done" || canUndo);
  });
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
    checkCodes: run(readCodes),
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
