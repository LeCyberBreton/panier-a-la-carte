import { useTranslation } from "react-i18next";

import { ReadyHead } from "../../ui/components/ReadyHead.jsx";
import { ListTitle } from "./ListTitle.jsx";

/**
 * The name of the list, or "List ready!" when it has just been made from the
 * menus, for as long as nothing was bought (A14).
 * @param {{list: object, items: object[], ready?: boolean,
 *   renaming: boolean}} props The list, its items, whether it has just been
 *   made, and the props of ListTitle.
 */
export function ListHeading({ list, items, ready, ...renaming }) {
  const { t } = useTranslation();
  const fresh = items.length > 0 && items.every((i) => i.status === "todo");
  return ready && fresh && list.state === "open" && !renaming.renaming ? (
    <ReadyHead as="h1" title={t("shopping.ready")} detail={list.name} />
  ) : (
    <ListTitle name={list.name} {...renaming} />
  );
}
