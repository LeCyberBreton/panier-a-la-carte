import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Check, Undo2 } from "../../ui/icons/index.js";
import add from "../shopping/add/Add.module.css";

/**
 * What was just done, on one line, and the way back (UX-02), as on the page
 * that adds items.
 * @param {{message: string|null, onUndo: () => void}} props The message, or
 *   null when there is nothing to undo.
 */
export function Told({ message, onUndo }) {
  const { t } = useTranslation();
  return (
    <div role="status">
      {message && (
        <div className={add.last}>
          <span className={add.lastName}>
            <Icon glyph={Check} />
            <span>{message}</span>
          </span>
          <Button variant="quiet" icon={Undo2} onClick={onUndo}>
            {t("inStore.undo")}
          </Button>
        </div>
      )}
    </div>
  );
}
