import { cleanSymptoms, symptomsOf } from "../../domain/journal/symptoms.js";
import { randomId } from "../records.js";

/**
 * The changes of the personal symptoms of a person (JRN-03, J2), made with the
 * `change` of the person store. A symptom is never deleted, so that the
 * scores of past entries keep their name.
 * @param {(id: string, changes: (person: object) => object) => Promise<void>}
 *   change Changes a person.
 */
export function symptomChanges(change) {
  const updateList = (id, update) =>
    change(id, (person) => ({ symptoms: update(symptomsOf(person)) }));
  const edit = (symptomId, patch) => (list) =>
    list.map((item) => (item.id === symptomId ? { ...item, ...patch } : item));
  return {
    /** Adds a personal symptom, shown. */
    addSymptom: (id, label) =>
      updateList(id, (list) =>
        cleanSymptoms([...list, { id: randomId(), label, hidden: false }]),
      ),
    /** Renames a personal symptom: past entries keep their scores. */
    renameSymptom: (id, symptomId, label) =>
      updateList(id, (list) => cleanSymptoms(edit(symptomId, { label })(list))),
    /** Hides or shows a personal symptom. */
    setSymptomHidden: (id, symptomId, hidden) =>
      updateList(id, edit(symptomId, { hidden })),
  };
}
