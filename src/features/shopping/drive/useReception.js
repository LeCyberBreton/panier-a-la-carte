import { useState } from "react";
import { useTranslation } from "react-i18next";

import { missingContents } from "../../../domain/shopping/drive.js";
import { useOnce } from "../../../ui/useOnce.js";

/**
 * Ending the reception: the list of what is missing, and undoing it (CRS-43).
 * @param {{shopping: {reception: object}, list: object, items: object[],
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} options
 * @returns {{finished: {created: object|null}|null, finish: () => Promise<void>,
 *   undo: () => Promise<void>}}
 */
export function useReception({ shopping, list, items, run }) {
  const { t } = useTranslation();
  const [finished, setFinished] = useState(null);

  const finish = useOnce(async () => {
    let created = null;
    const name = t("drive.missingName", { name: list.name });
    const kept = await run(async () => {
      created = await shopping.reception.finish(
        list.id,
        name,
        missingContents(items),
      );
    });
    if (kept) {
      setFinished({ created });
    }
  });
  const undo = async () => {
    const createdId = finished.created?.id ?? null;
    if (await run(() => shopping.reception.undoFinish(list.id, createdId))) {
      setFinished(null);
    }
  };
  return { finished, finish, undo };
}
