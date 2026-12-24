import { Lead } from "../../ui/components/Lead.jsx";
import { MenusReady } from "./first/MenusReady.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * The title of the menus, or that they have just been made (A14).
 * @param {{planning: object, ready: boolean}} props The planning of the week,
 *   and whether its first menus have just been made.
 */
export function WeekTitle({ planning, ready }) {
  const { t } = useMenuTexts();
  return ready && planning.value?.week ? (
    <MenusReady planning={planning} />
  ) : (
    <>
      <h1>{t("menus.title")}</h1>
      <Lead>{t("menus.lead")}</Lead>
    </>
  );
}
