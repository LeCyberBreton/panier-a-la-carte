/**
 * What a person holds only for the journal: the personal symptoms, the foods
 * to watch and those the user ignored (2.11). A backup made without the
 * journal leaves them out too (J3), and restoring it leaves them as they are.
 */
export const JOURNAL_PERSON_FIELDS = {
  symptoms: [],
  watch: [],
  dismissed: {},
};

/**
 * Empties the journal data of the people of a backup.
 * @param {object[]} people The records of the person table.
 * @returns {object[]} The same people, without their journal data.
 */
export const withoutJournalFields = (people) =>
  people.map((person) => ({ ...person, ...JOURNAL_PERSON_FIELDS }));

/**
 * Gives back to the people of a file without a journal the journal data they
 * have on the device, so that restoring does not empty them.
 * @param {object[]} writes The people the import is about to write.
 * @param {object[]} local The people held on the device.
 * @returns {object[]} The people to write.
 */
export function keepJournalFields(writes, local) {
  const byId = new Map(local.map((person) => [person.id, person]));
  const fields = Object.keys(JOURNAL_PERSON_FIELDS);
  return writes.map((person) => {
    const own = byId.get(person.id);
    return own
      ? { ...person, ...Object.fromEntries(fields.map((f) => [f, own[f]])) }
      : person;
  });
}
