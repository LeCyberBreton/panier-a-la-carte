import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { AddPanel } from "../../ui/components/AddPanel.jsx";
import { UserPlus } from "../../ui/icons/index.js";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { NameForm } from "../shopping/NameForm.jsx";
import styles from "./Household.module.css";
import { useRemoval } from "../shopping/useRemoval.js";
import { useResource } from "../shopping/useResource.js";
import { PersonRow } from "./PersonRow.jsx";

// What can be done with one person, each change kept at once.
function actionsOf(people, person, run, remove) {
  const keep = (change) => (value) => run(() => change(person.id, value));
  return {
    rename: keep(people.rename),
    setKind: keep(people.setKind),
    setAgeBand: keep(people.setAgeBand),
    setCoefficient: keep(people.setCoefficient),
    remove: () => remove(person),
  };
}

// Two ways to add someone: to the household, or as a guest (FOY-03, FOY-05),
// folded under one button once someone is there.
function AddForms({ add, empty }) {
  const { t } = useTranslation();
  const missing = t("household.people.missingName");
  return (
    <AddPanel
      title={t("household.people.addTitle")}
      icon={UserPlus}
      open={empty}
    >
      <NameForm
        label={t("household.people.name")}
        action={t("household.people.addMember")}
        missingMessage={missing}
        onSubmit={add("member")}
      />
      <NameForm
        label={t("household.people.guestName")}
        action={t("household.people.addGuest")}
        missingMessage={missing}
        onSubmit={add("guest")}
      />
    </AddPanel>
  );
}

/**
 * The people of the household and their guests (FOY-01 to FOY-05): a name is
 * enough to add one, as a member or a guest; the rest is completed later.
 * Nothing about health is asked here.
 * @param {{people: object}} props The person repository.
 */
export function PeopleSection({ people }) {
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => people.all(), [people]));
  const { value: all, loaded, error, run } = resource;
  const { removed, remove, undo } = useRemoval(people, run);
  const add = (kind) => (name) => run(() => people.create({ name, kind }));
  return (
    <section>
      <h2>{t("household.people.title")}</h2>
      <p className={styles.intro}>{t("household.people.intro")}</p>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && all.length === 0 && <p>{t("household.people.empty")}</p>}
      <ul className={styles.people} aria-label={t("household.people.title")}>
        {all?.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            actions={actionsOf(people, person, run, remove)}
          />
        ))}
      </ul>
      <UndoNotice
        message={
          removed && t("household.people.removed", { name: removed.name })
        }
        action={t("shopping.undo")}
        onUndo={undo}
      />
      {loaded && <AddForms add={add} empty={all.length === 0} />}
    </section>
  );
}
