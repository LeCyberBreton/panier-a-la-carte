import { useTranslation } from "react-i18next";

import { useList } from "../useList.js";
import { Drive } from "./Drive.jsx";
import { BackLink } from "../../../ui/components/BackLink.jsx";

/**
 * A list used for a drive order (CRS-40 to CRS-43). A closed list is only read,
 * unless its reception was just validated, which can still be undone.
 * @param {{shopping: object, listId: string}} props The repositories and the
 *   list.
 */
export function DriveScreen({ shopping, listId }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = useList(shopping, listId);
  const list = value?.list;
  return (
    <>
      <BackLink href={`#/shopping/${listId}`}>{t("drive.back")}</BackLink>
      {list && <h1>{t("drive.title", { name: list.name })}</h1>}
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !list && <p>{t("shopping.notFound")}</p>}
      {list && <Drive value={value} shopping={shopping} run={run} />}
    </>
  );
}
