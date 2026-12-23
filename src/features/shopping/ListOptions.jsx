import { useTranslation } from "react-i18next";

import { Fold } from "../../ui/components/Fold.jsx";
import { ListState } from "./ListState.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

function DriveLink({ listId }) {
  const { t } = useTranslation();
  return (
    <a className={styles.link} href={`#/shopping/${listId}/drive`}>
      {t("drive.enter")}
    </a>
  );
}

// Less used, they wait in a fold (LIS-03). A closed list can only be opened
// again.
/**
 * Renaming, closing and the drive mode of a list.
 * @param {{closed: boolean, listId: string, onRename: () => void,
 *   onSwitch: () => void}} props The state of the list and its actions.
 */
export function ListOptions({ closed, listId, onRename, onSwitch }) {
  const { t } = useTranslation();
  return (
    <Fold title={t("shopping.more")} remember="shopping.more">
      <div className={parts.options}>
        {!closed && (
          <button type="button" className={styles.button} onClick={onRename}>
            {t("shopping.rename")}
          </button>
        )}
        <ListState closed={closed} onChange={onSwitch} />
        {!closed && <DriveLink listId={listId} />}
      </div>
    </Fold>
  );
}
