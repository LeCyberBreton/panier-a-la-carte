/** Where the import is: nothing yet, a file to confirm, done, or refused. */
export const INITIAL_IMPORT = { step: "idle", canUndo: false };

/**
 * Moves the import from one step to the next.
 * @param {object} state The current state.
 * @param {{type: string}} action What happened.
 * @returns {object} The next state.
 */
export function importReducer(state, action) {
  switch (action.type) {
    case "checked":
      return {
        ...state,
        step: "preview",
        parsed: action.parsed,
        local: action.local,
        mode: "merge",
      };
    case "mode":
      return { ...state, mode: action.mode };
    case "failed":
      return { ...state, step: "error", error: action.error };
    case "applied":
      return { step: "done", canUndo: true };
    case "undone":
      return { step: "undone", canUndo: false };
    case "canUndo":
      return { ...state, canUndo: action.value };
    case "reset":
      return { ...INITIAL_IMPORT, canUndo: state.canUndo };
    default:
      return state;
  }
}
