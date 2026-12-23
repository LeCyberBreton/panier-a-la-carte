import { useTranslation } from "react-i18next";

import { BRISTOL, SCALES } from "../../domain/journal/entries.js";
import { Field } from "../../ui/components/Field.jsx";
import styles from "./Journal.module.css";
import { scoreSetters } from "./entryDraft.js";
import { MealsField } from "./MealsField.jsx";
import { PersonalSymptoms } from "./PersonalSymptoms.jsx";
import { ScaleField } from "./ScaleField.jsx";

const SCORES = Array.from({ length: 11 }, (_, value) => ({
  value,
  label: String(value),
}));

// The person, chosen among the household and its guests, and the moment.
function Who({ draft, people, set, setPerson }) {
  const { t } = useTranslation();
  const input = (name, type) => (
    <Field label={t(`journal.${name}`)}>
      {(ids) => (
        <input
          {...ids}
          type={type}
          value={draft[name]}
          onChange={(event) => set({ [name]: event.target.value })}
        />
      )}
    </Field>
  );
  return (
    <>
      <Field label={t("journal.person")}>
        {(ids) => (
          <select
            {...ids}
            value={draft.personId ?? ""}
            onChange={(event) => setPerson(event.target.value || null)}
          >
            <option value="" />
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className={styles.moment}>
        {input("date", "date")}
        {input("time", "time")}
      </div>
    </>
  );
}

// A note, free (2.9).
function Note({ draft, set }) {
  const { t } = useTranslation();
  return (
    <Field label={t("journal.note")}>
      {(ids) => (
        <textarea
          {...ids}
          rows={3}
          value={draft.note}
          onChange={(event) => set({ note: event.target.value })}
        />
      )}
    </Field>
  );
}

// Pain, bloating and gas, from 0 to 10 or not noted (JRN-02).
function BasicScales({ draft, set }) {
  const { t } = useTranslation();
  return SCALES.map((scale, index) => (
    <ScaleField
      key={scale}
      legend={t(`journal.scale.${scale}`)}
      hint={index === 0 ? t("journal.scaleHint") : undefined}
      name={scale}
      options={SCORES}
      value={draft[scale]}
      onChange={(value) => set({ [scale]: value })}
    />
  ));
}

/**
 * The fields of an entry (2.9): who and when, each symptom from 0 to 10 or
 * not noted, the transit on the Bristol scale, and a note (J7).
 * @param {{draft: object, people: object[], peopleStore: object,
 *   run: Function, set: (patch: object) => void}} props
 */
export function EntryFields({ draft, people, peopleStore, run, set }) {
  const { t } = useTranslation();
  const bristol = BRISTOL.map((value) => ({
    value,
    label: t(`journal.bristolType.${value}`),
  }));
  const { noted, setPerson, setScore } = scoreSetters(draft, people, set);
  return (
    <>
      <Who draft={draft} people={people} set={set} setPerson={setPerson} />
      <BasicScales draft={draft} set={set} />
      <PersonalSymptoms
        person={people.find(({ id }) => id === draft.personId)}
        noted={noted}
        scores={SCORES}
        people={peopleStore}
        run={run}
        onScore={setScore}
      />
      <ScaleField
        legend={t("journal.bristol")}
        name="bristol"
        options={bristol}
        value={draft.bristol}
        column
        onChange={(value) => set({ bristol: value })}
      />
      <MealsField meals={draft.meals} onChange={(meals) => set({ meals })} />
      <Note draft={draft} set={set} />
    </>
  );
}
