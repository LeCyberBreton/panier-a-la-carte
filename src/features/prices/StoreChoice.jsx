import { useTranslation } from "react-i18next";

import controls from "../shopping/inStore/Controls.module.css";
import { Labelled } from "./Labelled.jsx";

/**
 * The store of the price, when none was chosen for the trip (REF-17).
 * @param {{stores: object[], storeId: string|null,
 *   onChange: (id: string) => void}} props
 */
export function StoreChoice({ stores, storeId, onChange }) {
  const { t } = useTranslation();
  return (
    <Labelled label={t("prices.store")}>
      {(id) => (
        <select
          id={id}
          className={controls.input}
          value={storeId ?? ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">{t("shopping.noStore")}</option>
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
