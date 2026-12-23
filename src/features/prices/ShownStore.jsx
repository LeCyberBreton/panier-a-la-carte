import { useTranslation } from "react-i18next";

import controls from "../shopping/inStore/Controls.module.css";
import { Labelled } from "./Labelled.jsx";

/**
 * Chooses the store whose prices are shown, all of them by default (REF-32).
 * Changing it replaces the address, so that going back leaves the prices.
 * @param {{stores: object[], storeId: string|null,
 *   address: (storeId: string|null) => string}} props
 */
export function ShownStore({ stores, storeId, address }) {
  const { t } = useTranslation();
  if (stores.length === 0) {
    return null;
  }
  return (
    <Labelled label={t("catalogue.shownStore")}>
      {(id) => (
        <select
          id={id}
          className={controls.input}
          value={storeId ?? ""}
          onChange={(event) =>
            window.location.replace(address(event.target.value || null))
          }
        >
          <option value="">{t("shopping.allStores")}</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
      )}
    </Labelled>
  );
}
