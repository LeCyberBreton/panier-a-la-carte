import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";

const SIGNS = ["blood", "weight", "fever", "night", "transit", "family"];

/**
 * The permanent link "When to see a doctor" of the journal, and what it says
 * (SAN-07, 1.4).
 */
export function ConsultLink() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button compact onClick={() => setOpen(true)}>
        {t("journal.consult")}
      </Button>
      {open && (
        <BottomSheet
          title={t("journal.consult")}
          onClose={() => setOpen(false)}
        >
          <p>{t("journal.consultIntro")}</p>
          <ul>
            {SIGNS.map((sign) => (
              <li key={sign}>{t(`journal.signs.${sign}`)}</li>
            ))}
          </ul>
          <p>
            <strong>{t("journal.emergency")}</strong>
          </p>
          <Button variant="primary" onClick={() => setOpen(false)}>
            {t("journal.close")}
          </Button>
        </BottomSheet>
      )}
    </>
  );
}
