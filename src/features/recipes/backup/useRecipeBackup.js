import { useCallback, useEffect, useState } from "react";

const WEEK = 7 * 24 * 60 * 60 * 1000;

const NEVER = { lastAt: null, reminder: false, due: false };

async function readState(settings) {
  if (!settings) {
    return NEVER;
  }
  const { lastAt, reminder } = await settings.getRecipeBackup();
  const old = !lastAt || Date.now() - Date.parse(lastAt) > WEEK;
  return { lastAt, reminder, due: reminder && old };
}

/**
 * When the recipes were last saved, whether to remind it, and whether a
 * reminder is due: never saved, or more than a week ago (SAV-06).
 * @param {object|null} settings The settings repository.
 * @returns {{lastAt: string|null, reminder: boolean, due: boolean,
 *   setReminder: (on: boolean) => Promise<void>, reload: () => Promise<void>}}
 */
export function useRecipeBackup(settings) {
  const [state, setState] = useState(NEVER);
  const reload = useCallback(
    async () => setState(await readState(settings)),
    [settings],
  );
  useEffect(() => {
    let current = true;
    readState(settings).then(
      (read) => current && setState(read),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [settings]);
  const setReminder = async (on) => {
    await settings.setRecipeReminder(on);
    await reload();
  };
  return { ...state, setReminder, reload };
}
