import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../../ui/components/Button.jsx";
import { Plus } from "../../../ui/icons/index.js";
import styles from "./Add.module.css";

/**
 * The way to the screen that adds items: the main action of an empty list, a
 * dashed line above the items of another (SIM-03).
 * @param {{listId: string, store: object|null, empty: boolean}} props The
 *   list, the store on show, and whether the list has no item.
 */
export function AddLink({ listId, store, empty }) {
  const { t } = useTranslation();
  const place = store ? `/${store.id}` : "";
  return (
    <ButtonLink
      variant={empty ? "primary" : "secondary"}
      className={empty ? undefined : styles.link}
      icon={Plus}
      data-tour="shopping-add"
      href={`#/shopping/${listId}/add${place}`}
    >
      {t("shopping.addTitle")}
    </ButtonLink>
  );
}
