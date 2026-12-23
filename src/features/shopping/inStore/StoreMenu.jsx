import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Ellipsis } from "../../../ui/icons/index.js";
import { PriceEntrySetting } from "../../prices/PriceEntrySetting.jsx";
import controls from "./Controls.module.css";
import styles from "./InStore.module.css";
import { useWakeLock } from "./useWakeLock.js";

function MenuSheet({ awake, priceEntry, onClose }) {
  const { t } = useTranslation();
  return (
    <BottomSheet title={t("inStore.menu")} onClose={onClose}>
      <div className={controls.sheet}>
        {awake.supported && (
          <label>
            <input
              type="checkbox"
              checked={awake.on}
              onChange={(event) => awake.setOn(event.target.checked)}
            />{" "}
            {t("inStore.keepAwake")}
          </label>
        )}
        {priceEntry && <PriceEntrySetting {...priceEntry} />}
        <button type="button" className={controls.secondary} onClick={onClose}>
          {t("inStore.closeMenu")}
        </button>
      </div>
    </BottomSheet>
  );
}

/**
 * The settings of a trip, out of the way in a menu (P1): keeping the screen
 * on (CRS-35), on by itself for as long as the trip lasts, and noting prices
 * while shopping (ALG-03).
 * @param {{priceEntry: {on: boolean,
 *   onChange: (on: boolean) => void}|null}} props The price setting and how
 *   to change it; none without a place to keep it.
 */
export function StoreMenu({ priceEntry }) {
  const { t } = useTranslation();
  const awake = useWakeLock();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={styles.quit}
        aria-label={t("inStore.menu")}
        title={t("inStore.menu")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon glyph={Ellipsis} />
      </button>
      {open && (
        <MenuSheet
          awake={awake}
          priceEntry={priceEntry}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
