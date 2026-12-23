import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { Store } from "../../ui/icons/index.js";
import { Field } from "./Field.jsx";
import styles from "./Shopping.module.css";

/**
 * Chooses the store whose articles and aisle order are shown, and leads to the
 * management of the stores.
 * @param {{stores: object[], storeId: string,
 *   onChange: (storeId: string) => void}} props The stores and the choice.
 */
export function StoreFilter({ stores, storeId, onChange }) {
  const { t } = useTranslation();
  return (
    <div className={styles.form} data-tour="shopping-stores">
      {stores.length > 0 && (
        <Field name="filter" className={styles.wide}>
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
      )}
      <ButtonLink compact icon={Store} href="#/household">
        {t("shopping.manageStores")}
      </ButtonLink>
    </div>
  );
}
