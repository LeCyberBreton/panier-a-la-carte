import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { Mic } from "../../../ui/icons/index.js";
import styles from "./Add.module.css";

/**
 * How to dictate, in three steps. The voice goes to the keyboard of the phone:
 * the application never listens (CRS-16).
 */
export function DictationHelp() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="quiet"
        icon={Mic}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {t("shopping.dictation.title")}
      </Button>
      {open && (
        <BottomSheet
          closable
          title={t("shopping.dictation.title")}
          onClose={() => setOpen(false)}
        >
          <ol className={styles.steps}>
            {["field", "mic", "speak", "ok"].map((step) => (
              <li key={step}>{t(`shopping.dictation.${step}`)}</li>
            ))}
          </ol>
          <p className={styles.note}>{t("shopping.dictation.note")}</p>
        </BottomSheet>
      )}
    </>
  );
}
