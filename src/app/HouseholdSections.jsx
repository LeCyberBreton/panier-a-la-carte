import { useTranslation } from "react-i18next";

import { BackLink } from "../ui/components/BackLink.jsx";
import { Lead } from "../ui/components/Lead.jsx";

/**
 * One screen of the household: the way back, named (SIM-16), its title,
 * what it is for in one sentence (SIM-10), then its content.
 * @param {{name: string, tourEntry?: import("react").ReactNode,
 *   children: import("react").ReactNode}} props The section, the "Help" of
 *   its tour if it has one, and the content.
 */
export function SectionPage({ name, tourEntry, children }) {
  const { t } = useTranslation();
  return (
    <>
      <BackLink href="#/more">{t("nav.more")}</BackLink>
      {tourEntry}
      <h1>{t(`household.sections.${name}.title`)}</h1>
      <Lead>{t(`household.sections.${name}.lead`)}</Lead>
      {children}
    </>
  );
}
