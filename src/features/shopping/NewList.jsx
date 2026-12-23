import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Plus } from "../../ui/icons/index.js";
import { NameForm } from "./NameForm.jsx";

/**
 * The main action of the lists: "New list", at the bottom within reach of
 * the thumb (SIM-12); its name is asked in a sheet.
 * @param {{onCreate: (name: string) => void}} props What to do with the name.
 */
export function NewList({ onCreate }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Dock>
        <Button
          variant="primary"
          wide
          icon={Plus}
          onClick={() => setOpen(true)}
          data-tour="lists-new"
        >
          {t("shopping.newListButton")}
        </Button>
      </Dock>
      {open && (
        <BottomSheet title={t("shopping.newListButton")} onClose={close}>
          <NameForm
            label={t("shopping.newList")}
            action={t("shopping.create")}
            onSubmit={(name) => {
              close();
              onCreate(name);
            }}
          >
            <Button variant="quiet" onClick={close}>
              {t("shopping.cancel")}
            </Button>
          </NameForm>
        </BottomSheet>
      )}
    </>
  );
}
