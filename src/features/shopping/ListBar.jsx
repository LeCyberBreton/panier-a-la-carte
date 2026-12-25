import { ShareList } from "../sharing/ShareList.jsx";
import { ListOptions } from "./ListOptions.jsx";
import parts from "./Parts.module.css";

/**
 * The line under the title of a list: where it stands, then what is done with
 * it as a whole: sending it, and the rest behind "⋯" (LIS-03).
 * @param {{shopping: object, listId: string, closed: boolean,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   onRename: () => void, children: import("react").ReactNode}} props The
 *   repositories, the list, how to change the data, what to do to rename the
 *   list, and where it stands.
 */
export function ListBar(props) {
  const { shopping, listId, closed, run, onRename, children } = props;
  const { lists, sharing } = shopping;
  // Closing loses nothing, so it asks no confirmation (UX-02, CRS-50).
  const onSwitch = () =>
    run(() => (closed ? lists.reopen(listId) : lists.close(listId)));
  return (
    <div className={parts.bar}>
      <div className={parts.whole}>{children}</div>
      <div className={parts.tools}>
        <ShareList sharing={sharing} listId={listId} />
        <ListOptions {...{ closed, listId, onRename, onSwitch }} />
      </div>
    </div>
  );
}
