import { useTranslation } from "react-i18next";

import { groupByAisle } from "../../../domain/shopping/aisles.js";
import { aisleTone } from "../../../ui/components/ItemPicture.jsx";
import styles from "./InStore.module.css";
import { TodoRow } from "./TodoRow.jsx";

/**
 * What is left to take, in the order of the aisles of the store, with a count
 * per aisle (CRS-30, CRS-32).
 * @param {{items: object[], order?: string[], onTake: (item: object) => void,
 *   onOptions: (item: object) => void}} props
 */
export function TodoGroups({ items, order, onTake, onOptions }) {
  const { t } = useTranslation();
  return groupByAisle(items, order).map((group) => {
    const name = t(`aisle.${group.aisle ?? "none"}`);
    return (
      <section key={group.aisle ?? "none"} aria-label={name}>
        <div className={styles.aisle} style={aisleTone(group.aisle)}>
          <h2 className={styles.heading}>{name}</h2>
          <span>{t("inStore.toTake", { count: group.items.length })}</span>
        </div>
        <ul className={styles.list}>
          {group.items.map((item) => (
            <TodoRow
              key={item.id}
              item={item}
              onTake={() => onTake(item)}
              onOptions={() => onOptions(item)}
            />
          ))}
        </ul>
      </section>
    );
  });
}
