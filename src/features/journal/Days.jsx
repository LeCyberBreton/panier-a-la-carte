import { useTranslation } from "react-i18next";

import { SCALES } from "../../domain/journal/entries.js";
import { mealsOf } from "../../domain/journal/meals.js";
import { customOf, symptomsOf } from "../../domain/journal/symptoms.js";
import cards from "./JournalDays.module.css";
import styles from "./Journal.module.css";

// What an entry noted, in a few words: the symptoms, then the transit.
function summaryOf(entry, person, t) {
  const parts = SCALES.filter((scale) => entry[scale] !== null).map((scale) =>
    t(`journal.summary.${scale}`, { value: entry[scale] }),
  );
  // Personal symptoms keep their name from the person, hidden or not.
  const names = new Map(symptomsOf(person).map(({ id, label }) => [id, label]));
  for (const [id, value] of Object.entries(customOf(entry))) {
    if (names.has(id)) {
      parts.push(
        t("journal.summary.personal", { label: names.get(id), value }),
      );
    }
  }
  if (entry.bristol !== null) {
    parts.push(t("journal.summary.bristol", { value: entry.bristol }));
  }
  return parts.length > 0 ? parts.join(" · ") : t("journal.onlyNote");
}

// "jeudi 10 décembre"
const dayText = (date, language) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(language, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// How many meals were linked, skipped ones left out (J6).
function LinkedMeals({ entry }) {
  const { t } = useTranslation();
  const count = mealsOf(entry).filter(
    ({ state }) => state !== "skipped",
  ).length;
  return (
    count > 0 && (
      <span className={styles.detail}>
        {t("journal.mealsLinked", { count })}
      </span>
    )
  );
}

function EntryRow({ entry, people }) {
  const { t } = useTranslation();
  const found = people.find(({ id }) => id === entry.personId);
  const person = found?.name ?? t("journal.unknownPerson");
  const time = entry.at.slice(11);
  return (
    <li>
      <a
        className={styles.entry}
        href={`#/journal/${entry.id}`}
        aria-label={t("journal.open", { time, person })}
      >
        <span className={styles.who}>
          <strong>{time}</strong>
          <span>{person}</span>
        </span>
        <span className={styles.detail}>{summaryOf(entry, found, t)}</span>
        <LinkedMeals entry={entry} />
        {entry.note && <span className={styles.detail}>{entry.note}</span>}
      </a>
    </li>
  );
}

/** The entries of each day, the latest day first (JRN-07). */
export function Days({ days, people }) {
  const { i18n } = useTranslation();
  return days.map(({ date, entries }) => (
    <section
      key={date}
      className={cards.day}
      aria-label={dayText(date, i18n.resolvedLanguage)}
    >
      <h2>{dayText(date, i18n.resolvedLanguage)}</h2>
      <ul className={`${styles.days} ${cards.days}`}>
        {entries.map((entry) => (
          <EntryRow key={entry.id} entry={entry} people={people} />
        ))}
      </ul>
    </section>
  ));
}
