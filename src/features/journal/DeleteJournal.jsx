import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Notice } from "../../ui/components/Notice.jsx";

/**
 * Deletes the whole journal, after a confirmation that says it cannot be
 * undone and that files already saved keep it (JRN-24).
 * @param {{count: number, onDelete: () => Promise<boolean>}} props How many
 *   entries there are, and what deletes them.
 */
export function DeleteJournal({ count, onDelete }) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const confirm = async () => {
    setAsking(false);
    setDone(await onDelete());
  };
  return (
    <>
      {count > 0 && (
        <Button variant="danger" onClick={() => setAsking(true)}>
          {t("journal.deleteAll.button")}
        </Button>
      )}
      {done && count === 0 && (
        <div role="status">
          <Notice tone="ok">{t("journal.deleteAll.done")}</Notice>
        </div>
      )}
      {asking && (
        <BottomSheet
          title={t("journal.deleteAll.title")}
          onClose={() => setAsking(false)}
        >
          <p>{t("journal.deleteAll.warning", { count })}</p>
          <Button variant="danger" onClick={confirm}>
            {t("journal.deleteAll.confirm")}
          </Button>
          <Button onClick={() => setAsking(false)}>
            {t("journal.deleteAll.cancel")}
          </Button>
        </BottomSheet>
      )}
    </>
  );
}
