import { useState } from "react";
import { useTranslation } from "react-i18next";

import { shareCapabilities } from "./capabilities.js";
import { ListCode } from "./codes/ListCode.jsx";
import { createSender } from "./sendList.js";
import { SyncHelp } from "./SyncHelp.jsx";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { Share2 } from "../../ui/icons/index.js";
import styles from "./Sharing.module.css";

const WAYS = [
  { way: "download", shown: () => true },
  { way: "share", shown: (can) => can.shareFile },
  { way: "copy", shown: (can) => can.copy },
];

// Without a camera on the other phone, or from afar.
function OtherWays({ onSend }) {
  const { t } = useTranslation();
  const can = shareCapabilities();
  return (
    <Fold title={t("share.otherwise")}>
      <p>{t("share.intro")}</p>
      <div className={styles.actions}>
        {WAYS.filter(({ shown }) => shown(can)).map(({ way }) => (
          <button
            key={way}
            type="button"
            className={styles.button}
            onClick={() => onSend(way)}
          >
            {t(`share.${way}`)}
          </button>
        ))}
      </div>
    </Fold>
  );
}

function ShareSheet({ sharing, listId, onClose }) {
  const { t } = useTranslation();
  const [result, setResult] = useState(null);
  const sender = createSender(sharing, listId);

  const send = async (way) => {
    try {
      const name = await sender[way]();
      setResult({ way, name });
    } catch (error) {
      // Closing the share menu is not a failure.
      setResult(error?.name === "AbortError" ? null : { way: "failed" });
    }
  };
  return (
    <BottomSheet closable title={t("share.title")} onClose={onClose}>
      <ListCode {...{ sharing, listId }} />
      <SyncHelp />
      <OtherWays onSend={send} />
      <div role="status">
        {result && (
          <p>{t(`share.done.${result.way}`, { name: result.name })}</p>
        )}
      </div>
    </BottomSheet>
  );
}

/**
 * The button that sends a list to another phone. Its words show, as the other
 * phone asks to tap them (SIM-13). It sends with a code to scan (JSN-50),
 * or as a file, through the share
 * menu or as a text to paste (JSN-01, JSN-02, JSN-07), chosen in a sheet.
 * @param {{sharing: object, listId: string}} props The repository of shared
 *   lists and the list.
 */
export function ShareList({ sharing, listId }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        compact
        icon={Share2}
        aria-haspopup="dialog"
        data-tour="shopping-share"
        onClick={() => setOpen(true)}
      >
        {t("share.title")}
      </Button>
      {open && (
        <ShareSheet
          sharing={sharing}
          listId={listId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
