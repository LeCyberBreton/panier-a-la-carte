import { useTranslation } from "react-i18next";

import { About } from "./About.jsx";
import { LegalPage } from "./LegalPage.jsx";
import { SectionPage } from "./HouseholdSections.jsx";
import { BackupScreen } from "../features/backup/BackupScreen.jsx";
import { StoredPriceEntry } from "../features/prices/StoredPriceEntry.jsx";
import { ThresholdSetting } from "../features/prices/ThresholdSetting.jsx";
import { ToleranceSetting } from "../features/prices/ToleranceSetting.jsx";
import { StoresSection } from "../features/shopping/StoresSection.jsx";
import { PeopleSection } from "../features/household/PeopleSection.jsx";
import { PersonScreen } from "../features/household/PersonScreen.jsx";
import { BackdropSetting } from "../features/household/BackdropSetting.jsx";
import { ThemeSetting } from "../features/household/ThemeSetting.jsx";
import { BudgetSetting } from "../features/household/BudgetSetting.jsx";
import { CheeseSetting } from "../features/household/CheeseSetting.jsx";
import { LandmarksSetting } from "../features/household/LandmarksSetting.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";
import { BackLink } from "../ui/components/BackLink.jsx";
import { Card } from "../ui/components/Card.jsx";
import { Fold } from "../ui/components/Fold.jsx";
import { LanguageSelect } from "../ui/LanguageSelect.jsx";
import styles from "./App.module.css";
import { Lead } from "../ui/components/Lead.jsx";

// The settings of the prices and the budget, kept apart (LIS-01), read
// again after a restore.
function PriceSettings({ settings, version }) {
  const { t } = useTranslation();
  return (
    <Fold
      title={t("household.priceSettings")}
      level={2}
      remember="household.prices"
    >
      {settings.getPriceEntry && (
        <StoredPriceEntry key={version} settings={settings} />
      )}
      <ThresholdSetting key={version} settings={settings} />
      {settings.getCheckoutTolerance && (
        <ToleranceSetting key={version} settings={settings} />
      )}
      <BudgetSetting key={version} settings={settings} />
    </Fold>
  );
}

// The language, the theme, the background and the landmarks, then the
// cheeses, the prices and the budget.
function Settings({ settings, dataVersion, backdrop, theme }) {
  return (
    <>
      <Card className={styles.block}>
        <LanguageSelect />
        {theme && <ThemeSetting {...theme} />}
        {backdrop && <BackdropSetting {...backdrop} />}
        {settings?.getLandmarks && (
          <LandmarksSetting key={dataVersion} settings={settings} />
        )}
      </Card>
      {settings?.getCheese && (
        <Card className={styles.block}>
          <CheeseSetting key={dataVersion} settings={settings} />
        </Card>
      )}
      {settings && <PriceSettings settings={settings} version={dataVersion} />}
    </>
  );
}

// The content of each screen of the household beside its people (P13).
// The stores and the people are read again after a restore.
const SECTIONS = {
  settings: (props) => <Settings {...props} />,
  stores: ({ stores, dataVersion }) => (
    <Card className={styles.block}>
      <StoresSection key={dataVersion} stores={stores} titled={false} />
    </Card>
  ),
  backup: ({ backup, onDataChanged, touring }) => (
    <Card className={styles.block}>
      <BackupScreen {...{ backup, onDataChanged, touring }} titled={false} />
    </Card>
  ),
  about: () => <About />,
  legal: () => <LegalPage name="legal" />,
  privacy: () => <LegalPage name="privacy" />,
};

// Which screens there are: the stores and the backup need their storage.
const sectionsOf = ({ stores, backup }) =>
  Object.keys(SECTIONS).filter(
    (name) => (name !== "stores" || stores) && (name !== "backup" || backup),
  );

// The people who eat here; the other screens are under "More".
function Overview(props) {
  const { t } = useTranslation();
  const { people, dataVersion } = props;
  return (
    <>
      <BackLink href="#/more">{t("nav.more")}</BackLink>
      <h1>{t("household.title")}</h1>
      <Lead>{t("household.lead")}</Lead>
      {people && (
        <Card className={styles.block}>
          <PeopleSection key={dataVersion} people={people} />
        </Card>
      )}
    </>
  );
}

/**
 * The people of the household, and a screen each for the settings, the
 * stores, the backup and the information about the application (P13).
 * @param {{settings: object|null, people?: object, ingredients?: object,
 *   route?: {personId: string|null, section: string|null}, stores?: object,
 *   backup: object|null,
 *   onDataChanged: () => Promise<void>, dataVersion: number,
 *   tourEntryProps: object, touring?: boolean, backdrop?: object,
 *   theme?: object}} props The repositories, the screen on show, what to do
 *   after a restore, how many there were, the entry of the backup tour and
 *   whether it runs, the strength of the backgrounds and the theme, with the
 *   ways to change them.
 */
export function HouseholdPage({ route, ingredients, ...props }) {
  if (props.people && route?.personId) {
    return (
      <PersonScreen
        people={props.people}
        ingredients={ingredients}
        personId={route.personId}
      />
    );
  }
  const section = route?.section;
  if (section && sectionsOf(props).includes(section)) {
    const tourEntry = section === "backup" && (
      <TourEntry {...props.tourEntryProps} />
    );
    return (
      <SectionPage name={section} tourEntry={tourEntry}>
        {SECTIONS[section](props)}
      </SectionPage>
    );
  }
  return <Overview {...props} />;
}
