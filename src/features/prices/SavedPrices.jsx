import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import styles from "./Prices.module.css";
import { usePriceTexts } from "./usePriceTexts.js";

// One price noted: the product, the amount, a word to correct it and the
// bin to delete it (SIM-13).
function SavedLine({ record, name, onCorrect, onRemove }) {
  const { t, texts } = usePriceTexts();
  return (
    <li className={styles.saved}>
      <span>
        {name} <strong>{texts.money(record.cents)}</strong>
      </span>
      <button
        type="button"
        className={styles.link}
        aria-label={t("prices.correctNamed", { name })}
        onClick={() => onCorrect(record)}
      >
        {t("prices.correct")}
      </button>
      <IconAction
        kind="remove"
        label={t("prices.deleteNamed", { name })}
        onClick={() => onRemove(record)}
      />
    </li>
  );
}

/**
 * The prices already noted for an item: correct or remove one (REF-15).
 * @param {{records: object[], products: object[],
 *   removal: ReturnType<typeof import("../shopping/useRemoval.js").useRemoval>,
 *   onCorrect: (record: object) => void}} props
 */
export function SavedPrices({ records, products, removal, onCorrect }) {
  const { t, texts } = usePriceTexts();
  const name = (record) =>
    texts.product(products.find((one) => one.id === record.productId));
  return (
    <>
      {records.length > 0 && (
        <ul className={styles.list} aria-label={t("prices.saved")}>
          {records.map((record) => (
            <SavedLine
              key={record.id}
              record={record}
              name={name(record)}
              onCorrect={onCorrect}
              onRemove={removal.remove}
            />
          ))}
        </ul>
      )}
      <UndoNotice
        message={removal.removed && t("prices.removed")}
        action={t("shopping.undo")}
        onUndo={removal.undo}
      />
    </>
  );
}
