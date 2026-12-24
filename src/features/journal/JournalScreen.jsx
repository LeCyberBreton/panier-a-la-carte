import { useTranslation } from "react-i18next";

import { entriesByDay } from "../../domain/journal/entries.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { NotebookPen, ShieldAlert } from "../../ui/icons/index.js";
import { Notice } from "../../ui/components/Notice.jsx";
import { ConsultLink } from "./ConsultSheet.jsx";
import { Days } from "./Days.jsx";
import { DeleteJournal } from "./DeleteJournal.jsx";
import { LandmarkPrompts } from "./LandmarkPrompts.jsx";
import styles from "./JournalDays.module.css";
import { Lead } from "../../ui/components/Lead.jsx";

// The title, what the journal is, the links, and the landmarks to put (SAN-07).
function Intro({ data, peopleStore, run, tourEntry }) {
  const { t } = useTranslation();
  return (
    <>
      <BackLink href="#/more">{t("nav.more")}</BackLink>
      {tourEntry}
      <h1>{t("journal.title")}</h1>
      <Lead>{t("journal.lead")}</Lead>
      <p className={styles.caution}>
        <Icon glyph={ShieldAlert} />
        <span>{t("journal.intro")}</span>
      </p>
      <div className={styles.links}>
        <ConsultLink />
        {data.landmarks && (
          <ButtonLink
            compact
            href="#/journal/landmarks"
            data-tour="journal-landmarks"
          >
            {t("journal.landmarks.link")}
          </ButtonLink>
        )}
      </div>
      <LandmarkPrompts data={data} peopleStore={peopleStore} run={run} />
    </>
  );
}

/**
 * The journal day by day, the latest first (JRN-07), with the way to add an
 * entry and the link "When to see a doctor" (SAN-07).
 * @param {{data: object, saved: boolean, journal: object, peopleStore: object,
 *   tourEntry: object|null, run: Function}} props
 */
export function JournalScreen(props) {
  const { data, saved, journal, peopleStore, tourEntry, run } = props;
  const { t } = useTranslation();
  const days = entriesByDay(data.entries);
  return (
    <>
      <Intro {...{ data, peopleStore, run, tourEntry }} />
      {data.people.length === 0 ? (
        <p>
          {t("journal.noPeople")}{" "}
          <a href="#/household">{t("journal.toHousehold")}</a>
        </p>
      ) : (
        <Button
          variant="primary"
          wide
          icon={NotebookPen}
          data-tour="journal-add"
          onClick={() => (window.location.hash = "#/journal/new")}
        >
          {t("journal.add")}
        </Button>
      )}
      {saved && (
        <div role="status">
          <Notice tone="ok">{t("journal.saved")}</Notice>
        </div>
      )}
      <div data-tour="journal-days">
        {days.length === 0 && <p>{t("journal.empty")}</p>}
        <Days days={days} people={data.people} />
      </div>
      <DeleteJournal
        count={data.entries.length}
        onDelete={() => run(() => journal.removeAll())}
      />
    </>
  );
}
