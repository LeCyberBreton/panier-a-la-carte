import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../ui/components/Button.jsx";
import { ReadyHead } from "../../ui/components/ReadyHead.jsx";
import { Undo2 } from "../../ui/icons/index.js";
import { SyncHelp } from "../sharing/SyncHelp.jsx";

// What tells whether the list was touched since.
const stampOf = (list, items) =>
  JSON.stringify([
    list.updatedAt,
    ...items.map((item) => [item.id, item.updatedAt, item.purchaseUpdatedAt]),
  ]);

/**
 * "List received!", with the way to undo it for as long as nothing was
 * changed: undoing would otherwise lose that change (FUS-41). Below, how to send the
 * changes back (JSN-52).
 * @param {{list: object, items: object[], onUndo: () => void}} props
 */
export function ReceivedHead({ list, items, onUndo }) {
  const { t } = useTranslation();
  const stamp = stampOf(list, items);
  const [first] = useState(stamp);
  return (
    <>
      <ReadyHead as="h1" title={t("receive.brief.ready")} detail={list.name} />
      {stamp === first && (
        <Button compact icon={Undo2} onClick={onUndo}>
          {t("receive.brief.undo")}
        </Button>
      )}
      <SyncHelp />
    </>
  );
}
