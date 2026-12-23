import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { usePriceTexts } from "../../prices/usePriceTexts.js";
import styles from "./Controls.module.css";

// The known products of the article can replace it in one touch (L2).
function KnownProducts({ choices, onMark }) {
  const { texts } = usePriceTexts();
  return choices.map(({ product }) => (
    <button
      key={product.id}
      type="button"
      className={styles.secondary}
      onClick={() => onMark("replaced", texts.product(product), product.id)}
    >
      {texts.product(product)}
    </button>
  ));
}

// Anything else is typed.
function ReplacementForm({ onMark }) {
  const { t } = useTranslation();
  const id = useId();
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);
  const submit = (event) => {
    event.preventDefault();
    setMissing(!name.trim());
    if (name.trim()) {
      onMark("replaced", name.trim());
    }
  };
  return (
    <form className={styles.sheet} onSubmit={submit}>
      <label htmlFor={id}>{t("inStore.replacedBy")}</label>
      <input
        id={id}
        className={styles.input}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {missing && <p role="alert">{t("inStore.missingReplacement")}</p>}
      <button type="submit" className={styles.primary}>
        {t("inStore.markReplaced")}
      </button>
    </form>
  );
}

/**
 * Says what replaces an item or, where that is still to be said, that it was
 * not found (CRS-36).
 * @param {{item: object, choices: {product: object}[],
 *   canMiss?: boolean, onClose: () => void,
 *   onMark: (status: "notFound"|"replaced", replacement?: string,
 *   productId?: string) => void}} props
 */
export function UnavailableSheet({ item, choices, canMiss, onClose, onMark }) {
  const { t } = useTranslation();
  return (
    <BottomSheet title={item.label} onClose={onClose}>
      <div className={styles.sheet}>
        {canMiss && (
          <button
            type="button"
            className={styles.secondary}
            onClick={() => onMark("notFound")}
          >
            {t("inStore.markNotFound")}
          </button>
        )}
        <KnownProducts choices={choices} onMark={onMark} />
        <ReplacementForm onMark={onMark} />
        <button type="button" className={styles.plain} onClick={onClose}>
          {t("shopping.cancel")}
        </button>
      </div>
    </BottomSheet>
  );
}
