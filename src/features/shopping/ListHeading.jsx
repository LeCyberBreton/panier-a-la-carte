import { useTranslation } from "react-i18next";

import { ReadyHead } from "../../ui/components/ReadyHead.jsx";
import { ListTitle } from "./ListTitle.jsx";
import { ReceivedHead } from "./ReceivedHead.jsx";

/**
 * The name of the list, or "List ready!" when it has just been made from the
 * menus, for as long as nothing was bought (A14).
 * @param {{list: object, items: object[], ready?: boolean,
 *   onUndo?: () => void, renaming: boolean}} props The list, its items, whether it has just been
 *   made, how to undo it when it has just been received, and the props of ListTitle.
 */
export function ListHeading({ list, items, ready, onUndo, ...renaming }) {
  const { t } = useTranslation();
  const fresh = items.length > 0 && items.every((i) => i.status === "todo");
  if (onUndo && list.state === "open" && !renaming.renaming) {
    return <ReceivedHead {...{ list, items, onUndo }} />;
  }
  return ready && fresh && list.state === "open" && !renaming.renaming ? (
    <ReadyHead as="h1" title={t("shopping.ready")} detail={list.name} />
  ) : (
    <ListTitle name={list.name} {...renaming} />
  );
}
