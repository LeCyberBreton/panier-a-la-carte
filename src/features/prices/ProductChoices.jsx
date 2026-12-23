import styles from "./Prices.module.css";
import { usePriceTexts } from "./usePriceTexts.js";

function Choice({ pressed, onClick, title, detail, price }) {
  return (
    <button
      type="button"
      className={styles.choice}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <span>
        {title}
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      {price && <strong>{price}</strong>}
    </button>
  );
}

/**
 * The known products of an article, the one bought last first (REF-10), and a
 * new one (REF-12).
 * @param {{choices: object[], chosen: string|null, stores: object[],
 *   onChoose: (id: string|null) => void}} props
 */
export function ProductChoices({ choices, chosen, stores, onChoose }) {
  const { t, texts } = usePriceTexts();
  const detail = (last) =>
    last &&
    [texts.unit(last), stores.find((one) => one.id === last.storeId)?.name]
      .filter(Boolean)
      .join(" · ");
  if (choices.length === 0) {
    return null;
  }
  return (
    <div className={styles.choices}>
      {choices.map(({ product, last }) => (
        <Choice
          key={product.id}
          pressed={chosen === product.id}
          onClick={() => onChoose(product.id)}
          title={texts.product(product)}
          detail={detail(last)}
          price={last && texts.money(last.cents)}
        />
      ))}
      <Choice
        pressed={chosen === null}
        onClick={() => onChoose(null)}
        title={t("prices.newProduct")}
      />
    </div>
  );
}
