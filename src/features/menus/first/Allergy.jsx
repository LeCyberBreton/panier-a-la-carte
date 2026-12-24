import { useState } from "react";

import { EU_ALLERGENS } from "../../../domain/household/criteria.js";
import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { ChevronRight, TriangleAlert } from "../../../ui/icons/index.js";
import { TickGroup } from "../../household/CriteriaFields.jsx";
import { useMenuTexts } from "../useMenuTexts.js";
import styles from "./First.module.css";

// The fourteen allergens to declare in the European Union.
function Allergens({ allergens, name, onChange, onClose }) {
  const { t } = useMenuTexts();
  return (
    <BottomSheet title={t("menus.first.allergy")} onClose={onClose}>
      <p>{t("menus.first.allergyHelp")}</p>
      <TickGroup
        bare
        legend={t("household.criteria.allergies")}
        codes={EU_ALLERGENS}
        chosen={allergens}
        label={name}
        onChange={(change) => onChange(change(allergens))}
      />
      <p>{t("household.criteria.allergyNote")}</p>
      <Button variant="primary" wide onClick={onClose}>
        {t("menus.first.allergyDone")}
      </Button>
    </BottomSheet>
  );
}

/**
 * "An allergy?" (FOY-13, A14): what is ticked is kept out of every menu, for
 * everyone, which is the safest until each person is told apart in the
 * household.
 * @param {{allergens: string[], onChange: (allergens: string[]) => void}}
 *   props
 */
export function Allergy({ allergens, onChange }) {
  const { t } = useMenuTexts();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const name = (code) => t(`ingredients.allergen.${code}`);
  return (
    <>
      <button
        type="button"
        className={styles.allergy}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon glyph={TriangleAlert} />
        <span className={styles.allergyText}>
          {t("menus.first.allergy")}
          {allergens.length > 0 && (
            <span className={styles.chosen}>
              {allergens.map(name).join(", ")}
            </span>
          )}
        </span>
        <Icon glyph={ChevronRight} />
      </button>
      {open && <Allergens {...{ allergens, name, onChange }} onClose={close} />}
    </>
  );
}
