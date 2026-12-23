import { useTranslation } from "react-i18next";

import { BackLink } from "../ui/components/BackLink.jsx";
import { LinkCard } from "../ui/components/Card.jsx";
import { Lead } from "../ui/components/Lead.jsx";
import { Info, Save, Settings, Store } from "../ui/icons/index.js";

// The legal pages have no line here: every screen links to them (LegalLinks).
const ICONS = { settings: Settings, stores: Store, backup: Save, about: Info };

/**
 * The other screens of the household, each a line that opens it, with a
 * summary and an arrow (P13, SIM-15), so that the page stays short.
 * @param {{sections: string[]}} props The sections offered.
 */
export function SectionLinks({ sections }) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("household.sectionsLabel")}>
      {sections
        .filter((name) => ICONS[name])
        .map((name) => (
          <LinkCard
            key={name}
            href={`#/household/${name}`}
            icon={ICONS[name]}
            detail={t(`household.sections.${name}.summary`)}
          >
            {t(`household.sections.${name}.title`)}
          </LinkCard>
        ))}
    </nav>
  );
}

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
      <BackLink href="#/household">{t("household.back")}</BackLink>
      {tourEntry}
      <h1>{t(`household.sections.${name}.title`)}</h1>
      <Lead>{t(`household.sections.${name}.lead`)}</Lead>
      {children}
    </>
  );
}
