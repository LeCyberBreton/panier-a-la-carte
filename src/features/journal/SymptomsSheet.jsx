import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  MAX_LABEL,
  MAX_SYMPTOMS,
  symptomsOf,
} from "../../domain/journal/symptoms.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Field } from "../../ui/components/Field.jsx";
import { useOnce } from "../../ui/useOnce.js";
import styles from "./Linked.module.css";

// Enter commits the name instead of sending the entry behind the sheet.
const onEnter = (action) => (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    action();
  }
};

// One symptom: its name, to rename, and a way to hide or show it (JRN-03).
function SymptomRow({ symptom, onRename, onHide }) {
  const { t } = useTranslation();
  const [label, setLabel] = useState(symptom.label);
  const rename = () => label.trim() !== symptom.label && onRename(label);
  return (
    <li className={styles.symptom}>
      <Field label={t("journal.symptoms.name")}>
        {(ids) => (
          <input
            {...ids}
            value={label}
            maxLength={MAX_LABEL}
            onChange={(event) => setLabel(event.target.value)}
            onKeyDown={onEnter(rename)}
          />
        )}
      </Field>
      <Button onClick={rename}>{t("journal.symptoms.rename")}</Button>
      <Button variant="quiet" onClick={() => onHide(!symptom.hidden)}>
        {t(symptom.hidden ? "journal.symptoms.show" : "journal.symptoms.hide")}
      </Button>
    </li>
  );
}

// The field and button to add a symptom, unless there are already too many.
function NewSymptom({ count, onAdd }) {
  const { t } = useTranslation();
  const [label, setLabel] = useState("");
  const addOnce = useOnce(onAdd);
  const add = async () => {
    if (label.trim() !== "" && (await addOnce(label))) {
      setLabel("");
    }
  };
  if (count >= MAX_SYMPTOMS) {
    return <p>{t("journal.symptoms.full", { max: MAX_SYMPTOMS })}</p>;
  }
  return (
    <>
      <Field label={t("journal.symptoms.new")}>
        {(ids) => (
          <input
            {...ids}
            value={label}
            maxLength={MAX_LABEL}
            onChange={(event) => setLabel(event.target.value)}
            onKeyDown={onEnter(add)}
          />
        )}
      </Field>
      <Button variant="primary" onClick={add}>
        {t("journal.symptoms.add")}
      </Button>
    </>
  );
}

/**
 * The personal symptoms of one person: add, rename, hide or show (JRN-03,
 * J2). A hidden one is no longer offered, and keeps its past scores.
 * @param {{person: object, people: object, run: Function,
 *   onClose: () => void}} props
 */
export function SymptomsSheet({ person, people, run, onClose }) {
  const { t } = useTranslation();
  const symptoms = symptomsOf(person);
  return (
    <BottomSheet
      title={t("journal.symptoms.title", { name: person.name })}
      onClose={onClose}
    >
      <p>{t("journal.symptoms.intro")}</p>
      <ul className={styles.symptoms}>
        {symptoms.map((symptom) => (
          <SymptomRow
            key={symptom.id + symptom.label}
            symptom={symptom}
            onRename={(name) =>
              run(() => people.renameSymptom(person.id, symptom.id, name))
            }
            onHide={(hidden) =>
              run(() => people.setSymptomHidden(person.id, symptom.id, hidden))
            }
          />
        ))}
      </ul>
      <NewSymptom
        count={symptoms.length}
        onAdd={(label) => run(() => people.addSymptom(person.id, label))}
      />
      <Button onClick={onClose}>{t("journal.close")}</Button>
    </BottomSheet>
  );
}
