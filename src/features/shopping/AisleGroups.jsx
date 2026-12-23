import { useTranslation } from "react-i18next";

import { groupByAisle } from "../../domain/shopping/aisles.js";
import { Card } from "../../ui/components/Card.jsx";
import { aisleTone, ItemPicture } from "../../ui/components/ItemPicture.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

/**
 * Items under the name of their aisle, one card per aisle, in the order of a
 * store.
 * @param {{items: object[], order?: string[],
 *   row: (item: object) => import("react").ReactNode}} props The items, the
 *   aisle order and how to show one item.
 */
export function AisleGroups({ items, order, row }) {
  const { t } = useTranslation();
  return (
    <section aria-label={t("shopping.items")}>
      {groupByAisle(items, order).map((group) => {
        const name = t(`aisle.${group.aisle ?? "none"}`);
        return (
          <Card
            key={group.aisle ?? "none"}
            className={parts.group}
            style={aisleTone(group.aisle)}
          >
            <h2 className={parts.aisleTitle}>
              <ItemPicture aisle={group.aisle ?? "other"} size="s" />
              {name}
            </h2>
            <ul
              className={`${styles.list} ${parts.groupList}`}
              aria-label={name}
            >
              {group.items.map(row)}
            </ul>
          </Card>
        );
      })}
    </section>
  );
}
