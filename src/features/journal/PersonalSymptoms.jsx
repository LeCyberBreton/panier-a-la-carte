import { useState } from "react";
import { useTranslation } from "react-i18next";

import { offeredSymptoms } from "../../domain/journal/symptoms.js";
import { Button } from "../../ui/components/Button.jsx";
import { ScaleField } from "./ScaleField.jsx";
import { SymptomsSheet } from "./SymptomsSheet.jsx";

/**
 * The personal symptoms of the person of the entry, each from 0 to 10 or not
 * noted, and the way to manage them (JRN-03, J2).
 * @param {{person: object|undefined, noted: Record<string, number>,
 *   scores: {value: number, label: string}[], people: object, run: Function,
 *   onScore: (id: string, value: number|null) => void}} props
 */
export function PersonalSymptoms({
  person,
  noted,
  scores,
  people,
  run,
  onScore,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  if (!person) {
    return null;
  }
  return (
    <>
      {offeredSymptoms(person, noted).map(({ id, label }) => (
        <ScaleField
          key={id}
          legend={label}
          name={`custom-${id}`}
          options={scores}
          value={noted[id] ?? null}
          onChange={(value) => onScore(id, value)}
        />
      ))}
      <Button variant="quiet" onClick={() => setOpen(true)}>
        {t("journal.symptoms.manage", { name: person.name })}
      </Button>
      {open && (
        <SymptomsSheet
          person={person}
          people={people}
          run={run}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
