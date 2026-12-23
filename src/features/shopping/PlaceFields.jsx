import { useTranslation } from "react-i18next";

import { AISLES } from "../../domain/shopping/aisles.js";
import { Field } from "./Field.jsx";
import styles from "./Shopping.module.css";

/**
 * Where an item is found: its aisle, and its store if there are stores.
 * @param {{draft: {aisle: string, storeId: string},
 *   set: (draft: object) => void, stores: object[]}} props The fields being
 *   typed and the stores.
 */
export function PlaceFields({ draft, set, stores }) {
  const { t } = useTranslation();
  const common = (name) => ({
    className: styles.field,
    value: draft[name],
    onChange: (event) => set({ ...draft, [name]: event.target.value }),
  });
  return (
    <>
      <Field name="aisle" className={styles.wide}>
        {(id) => (
          <select id={id} {...common("aisle")}>
            <option value="">{t("aisle.none")}</option>
            {AISLES.map((aisle) => (
              <option key={aisle} value={aisle}>
                {t(`aisle.${aisle}`)}
              </option>
            ))}
          </select>
        )}
      </Field>
      {stores.length > 0 && (
        <Field name="store" className={styles.wide}>
          {(id) => (
            <select id={id} {...common("storeId")}>
              <option value="">{t("shopping.noStore")}</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
    </>
  );
}
