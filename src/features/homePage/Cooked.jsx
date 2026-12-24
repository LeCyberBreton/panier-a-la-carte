import { useTranslation } from "react-i18next";

import { today } from "../../domain/menus/today.js";
import { useOnce } from "../../ui/useOnce.js";
import { Told } from "../fridge/Told.jsx";

/**
 * "Planned for tonight", once a dish made with what is left is the dinner,
 * with the way back (UX-02); only the same day.
 * @param {{cooked: {day: string, undo: () => Promise<void>}|null,
 *   setCooked: (cooked: null) => void,
 *   onFailed: () => void}} props What was just chosen, how to forget it, and
 *   what to do when the way back fails.
 */
export function Cooked({ cooked, setCooked, onFailed }) {
  const { t } = useTranslation();
  const undo = useOnce(async () => {
    try {
      await cooked.undo();
      setCooked(null);
    } catch {
      onFailed();
    }
  });
  return (
    <Told
      message={cooked?.day === today() ? t("fridge.planned") : null}
      onUndo={undo}
    />
  );
}
