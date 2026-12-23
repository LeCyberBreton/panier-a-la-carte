import { useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { ListState } from "./ListState.jsx";
import parts from "./Parts.module.css";

// Only for an open list: a closed one can only be opened again.
function OpenListOptions({ listId, onRename }) {
  const { t } = useTranslation();
  return (
    <>
      <button type="button" className={parts.option} onClick={onRename}>
        {t("shopping.rename")}
      </button>
      <a className={parts.option} href={`#/shopping/${listId}/drive`}>
        {t("drive.enter")}
      </a>
      <a className={parts.option} href="#/household/stores">
        {t("shopping.manageStores")}
      </a>
    </>
  );
}

/**
 * The less used actions of a list, behind "⋯" at the top (LIS-03): renaming,
 * closing, the drive mode and the stores.
 * @param {{closed: boolean, listId: string, onRename: () => void,
 *   onSwitch: () => void}} props The state of the list and its actions.
 */
export function ListOptions({ closed, listId, onRename, onSwitch }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const thenClose = (action) => () => {
    setOpen(false);
    action();
  };
  return (
    <>
      <IconAction
        kind="more"
        label={t("shopping.more")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      />
      {open && (
        <BottomSheet
          closable
          title={t("shopping.more")}
          onClose={() => setOpen(false)}
        >
          <div className={parts.options}>
            {!closed && (
              <OpenListOptions listId={listId} onRename={thenClose(onRename)} />
            )}
            <ListState closed={closed} onChange={thenClose(onSwitch)} />
          </div>
        </BottomSheet>
      )}
    </>
  );
}
