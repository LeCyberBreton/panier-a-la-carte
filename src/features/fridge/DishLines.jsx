import { ItemImage } from "../shopping/ItemImage.jsx";
import { Quantity } from "../shopping/Quantity.jsx";
import styles from "./Fridge.module.css";

/**
 * Some ingredients of a dish, each with its drawing and how much it takes.
 * @param {{needs: {ingredientId: string, label: string, aisle: string|null,
 *   quantity: number|null, unit: string}[]}} props The ingredients.
 */
export function DishLines({ needs }) {
  return (
    <ul className={styles.lines}>
      {needs.map((need) => (
        <li key={need.ingredientId}>
          <ItemImage item={need} />
          <span className={styles.label}>{need.label}</span>
          <Quantity item={need} />
        </li>
      ))}
    </ul>
  );
}
