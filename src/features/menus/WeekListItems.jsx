import { MealsNote } from "../shopping/MealsNote.jsx";
import { Quantity } from "../shopping/Quantity.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

// The name and the quantity, with what is rarer kept under a line: the meals
// it is for and the way to move it between the list and the stock (LIS-01).
function Item({ item, children, more }) {
  const { t } = useMenuTexts();
  const count = item.meals?.length ?? 0;
  return (
    <li className={styles.slot}>
      <span>
        {item.label} <Quantity item={item} />
      </span>
      {children}
      <details className={styles.more}>
        <summary className={styles.moreTitle}>
          {count > 0 ? t("menus.itemMeals", { count }) : t("menus.itemMore")}
        </summary>
        <MealsNote meals={item.meals} />
        {more}
      </details>
    </li>
  );
}

/**
 * The items a week needs, to buy, each of which can be marked always in
 * stock (CRS-03).
 * @param {{items: object[], onPantry: (id: string) => void}} props
 */
export function ToBuy({ items, onPantry }) {
  const { t } = useMenuTexts();
  return (
    <section aria-label={t("menus.listToBuy")}>
      <h2>{t("menus.listToBuy")}</h2>
      <ul className={styles.slots}>
        {items.map((item) => (
          <Item
            key={`${item.ingredientId}|${item.unit}`}
            item={item}
            more={
              <button
                type="button"
                className={styles.button}
                aria-label={t("menus.toPantryNamed", { name: item.label })}
                onClick={() => onPantry(item.ingredientId)}
              >
                {t("menus.toPantry")}
              </button>
            }
          />
        ))}
      </ul>
    </section>
  );
}

/**
 * The items always in stock that the week uses: not bought unless ticked
 * (CRS-03, S23).
 * @param {{items: object[], restock: Set<string>,
 *   onRestock: (id: string) => void, onOut: (id: string) => void}} props
 */
export function Pantry({ items, restock, onRestock, onOut }) {
  const { t } = useMenuTexts();
  if (items.length === 0) {
    return null;
  }
  return (
    <section aria-label={t("menus.listPantry")}>
      <h2>{t("menus.listPantry")}</h2>
      <p>{t("menus.listPantryHelp")}</p>
      <ul className={styles.slots}>
        {items.map((item) => (
          <Item
            key={`${item.ingredientId}|${item.unit}`}
            item={item}
            more={
              <button
                type="button"
                className={styles.button}
                aria-label={t("menus.fromPantryNamed", { name: item.label })}
                onClick={() => onOut(item.ingredientId)}
              >
                {t("menus.fromPantry")}
              </button>
            }
          >
            <label className={styles.tick}>
              <input
                type="checkbox"
                checked={restock.has(item.ingredientId)}
                onChange={() => onRestock(item.ingredientId)}
              />
              {t("menus.restock", { name: item.label })}
            </label>
          </Item>
        ))}
      </ul>
    </section>
  );
}
