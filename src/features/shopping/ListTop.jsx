import { useTranslation } from "react-i18next";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { ShareList } from "../sharing/ShareList.jsx";
import { ListOptions } from "./ListOptions.jsx";
import parts from "./Parts.module.css";

// Closing loses nothing, so it asks no confirmation (UX-02, CRS-50).
const switchOf = (lists, listId, closed, run) => () =>
  run(() => (closed ? lists.reopen(listId) : lists.close(listId)));

/**
 * The top of a list: the way back, then what is done with the list as a
 * whole: help, sending it, and the rest behind "⋯" (LIS-03).
 * @param {{shopping: object, listId: string, list?: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   tourEntry?: import("react").ReactNode, onRename: () => void}} props The
 *   repositories, the list once read, how to change the data, the entry of
 *   the guided tour, and what to do to rename the list.
 */
export function ListTop({ shopping, listId, list, run, tourEntry, onRename }) {
  const { t } = useTranslation();
  const closed = list?.state === "closed";
  return (
    <div className={parts.top}>
      <IconAction
        kind="previous"
        label={t("shopping.back")}
        href="#/shopping"
      />
      {list && (
        <>
          {tourEntry}
          <ShareList sharing={shopping.sharing} listId={listId} />
          <ListOptions
            closed={closed}
            listId={listId}
            onRename={onRename}
            onSwitch={switchOf(shopping.lists, listId, closed, run)}
          />
        </>
      )}
    </div>
  );
}
