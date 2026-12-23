import { useId } from "react";
import { useTranslation } from "react-i18next";

import styles from "./Shopping.module.css";

/**
 * A labelled field of an item form.
 * @param {{name: string, className: string,
 *   children: (id: string) => import("react").ReactNode}} props The key of
 *   the label, the width and the control to label.
 */
export function Field({ name, className, children }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={styles.label}>
        {t(`shopping.field.${name}`)}
      </label>
      {children(id)}
    </div>
  );
}
