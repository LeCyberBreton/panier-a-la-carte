import { useTranslation } from "react-i18next";

import { Field } from "./Field.jsx";
import styles from "./Shopping.module.css";

/**
 * Chooses the store whose articles and aisle order are shown; nothing without
 * stores.
 * @param {{stores: object[], storeId: string,
 *   onChange: (storeId: string) => void}} props The stores and the choice.
 */
export function StoreFilter({ stores, storeId, onChange }) {
  const { t } = useTranslation();
  if (stores.length === 0) {
    return null;
  }
  return (
    <div data-tour="shopping-stores">
      <Field name="filter">
        {(id) => (
          <select
            id={id}
            className={styles.field}
            value={storeId}
            onChange={(event) => onChange(event.target.value)}
          >
            <option value="">{t("shopping.allStores")}</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        )}
      </Field>
    </div>
  );
}
