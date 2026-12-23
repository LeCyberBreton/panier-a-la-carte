import { useTranslation } from "react-i18next";

import { NameForm } from "./NameForm.jsx";
import styles from "./Shopping.module.css";

/**
 * The name of the list on screen, or the form that renames it.
 * @param {{name: string, renaming: boolean, onCancel: () => void,
 *   onRename: (name: string) => void}} props The name, whether it is being
 *   changed, and what to do then.
 */
export function ListTitle({ name, renaming, onCancel, onRename }) {
  const { t } = useTranslation();
  return (
    <>
      <h1>{name}</h1>
      {renaming && (
        <NameForm
          label={t("shopping.listName")}
          action={t("shopping.confirm")}
          initial={name}
          onSubmit={onRename}
        >
          <button type="button" className={styles.button} onClick={onCancel}>
            {t("shopping.cancel")}
          </button>
        </NameForm>
      )}
    </>
  );
}
