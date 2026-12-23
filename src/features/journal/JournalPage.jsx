import { useState } from "react";
import { useTranslation } from "react-i18next";

import { EntryScreen } from "./EntryScreen.jsx";
import { JournalScreen } from "./JournalScreen.jsx";
import { LandmarksScreen } from "./LandmarksScreen.jsx";
import { useJournal } from "./useJournal.js";
import { BackLink } from "../../ui/components/BackLink.jsx";

// Which screen the address names: the list, a new entry, one entry, or the
// landmarks (2.11).
const screenOf = (route) =>
  route.creating
    ? "new"
    : route.landmarks
      ? "landmarks"
      : (route.entryId ?? "list");

/**
 * The journal of symptoms (2.9): the days, a new entry, or one entry. It
 * stays on screen from one to the other, so that it can say an entry was
 * just kept.
 * @param {{journal: object|null, people: object|null, weeks: object|null,
 *   recipes: object|null, settings: object|null, ingredients: object|null,
 *   tourEntry: object|null,
 *   route: {creating: boolean, landmarks: boolean,
 *     entryId: string|null}}} props
 */
export function JournalPage({ route, ...stores }) {
  const { journal } = stores;
  const { t } = useTranslation();
  const screen = screenOf(route);
  const [saved, setSaved] = useState(false);
  const [shown, setShown] = useState(screen);
  // The message goes once another screen is opened.
  if (shown !== screen) {
    setShown(screen);
    if (screen !== "list") {
      setSaved(false);
    }
  }
  if (!journal) {
    return <h1>{t("journal.title")}</h1>;
  }
  return (
    <Journal
      {...{ ...stores, screen, saved }}
      onSaved={() => {
        setSaved(true);
        window.location.hash = "#/journal";
      }}
    />
  );
}

function Journal({ screen, saved, onSaved, tourEntry, ...stores }) {
  const { journal, people } = stores;
  const { t } = useTranslation();
  const { value, loaded, error, run } = useJournal(stores);
  return (
    <>
      {screen !== "list" && (
        <BackLink href="#/journal">{t("journal.back")}</BackLink>
      )}
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && screen === "list" && (
        <JournalScreen
          data={value}
          saved={saved}
          journal={journal}
          peopleStore={people}
          tourEntry={tourEntry}
          run={run}
        />
      )}
      {loaded && screen === "landmarks" && (
        <LandmarksScreen data={value} peopleStore={people} run={run} />
      )}
      {loaded && !["list", "landmarks"].includes(screen) && (
        <EntryScreen
          key={screen}
          journal={journal}
          peopleStore={people}
          data={value}
          entryId={screen === "new" ? null : screen}
          run={run}
          onSaved={onSaved}
        />
      )}
    </>
  );
}
