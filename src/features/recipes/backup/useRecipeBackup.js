import { useCallback, useEffect, useState } from "react";

const WEEK = 7 * 24 * 60 * 60 * 1000;

/**
 * When the recipes were last saved, whether to remind it, and whether a
 * reminder is due: never saved, or more than a week ago (SAV-06).
 * @param {object|null} settings The settings repository.
 * @returns {{lastAt: string|null, reminder: boolean, due: boolean,
 *   setReminder: (on: boolean) => Promise<void>, reload: () => Promise<void>}}
 */
export function useRecipeBackup(settings) {
  const [state, setState] = useState({
    lastAt: null,
    reminder: false,
    due: false,
  });
  const reload = useCallback(
    () =>
      settings
        ? settings.getRecipeBackup().then(({ lastAt, reminder }) => {
            const old = !lastAt || Date.now() - Date.parse(lastAt) > WEEK;
            setState({ lastAt, reminder, due: reminder && old });
          })
        : Promise.resolve(),
    [settings],
  );
  useEffect(() => {
    reload().catch(() => {});
  }, [reload]);
  const setReminder = async (on) => {
    await settings.setRecipeReminder(on);
    await reload();
  };
  return { ...state, setReminder, reload };
}
