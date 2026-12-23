import { useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { NameForm } from "../shopping/NameForm.jsx";
import styles from "./Household.module.css";
import { PersonFields } from "./PersonFields.jsx";

function Panel({ person, actions }) {
  const { t } = useTranslation();
  return (
    <div className={styles.panel}>
      <NameForm
        label={t("household.people.name")}
        action={t("household.people.rename")}
        missingMessage={t("household.people.missingName")}
        initial={person.name}
        onSubmit={actions.rename}
      />
      <PersonFields person={person} actions={actions} />
      <IconAction
        kind="remove"
        label={t("household.people.removeNamed", { name: person.name })}
        onClick={actions.remove}
      />
    </div>
  );
}

// Change and needs: the actions on one person, under its name. Removing is
// offered in the panel, away from the everyday taps (I2).
function Actions({ person, open, onToggle }) {
  const { t } = useTranslation();
  return (
    <span className={styles.actions}>
      <IconAction
        kind="edit"
        aria-expanded={open}
        label={t("household.people.editNamed", { name: person.name })}
        onClick={onToggle}
      />
      <a
        className={`${styles.button} ${styles.pill}`}
        href={`#/household/${person.id}`}
        aria-label={t("household.people.criteriaNamed", {
          name: person.name,
        })}
      >
        {t("household.people.criteria")}
      </a>
    </span>
  );
}

/**
 * One person of the household: a summary, and a panel to change its name,
 * kind, age band and portion, or to remove it.
 * @param {{person: object, actions: object}} props The person and what can be
 *   done with it.
 */
export function PersonRow({ person, actions }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const summary = t("household.people.summary", {
    kind: t(`household.people.kind.${person.kind}`),
    ageBand: t(`household.people.ageBand.${person.ageBand}`),
    coefficient: new Intl.NumberFormat(i18n.resolvedLanguage).format(
      person.coefficient,
    ),
  });
  return (
    <li className={styles.person}>
      <span className={styles.initial} aria-hidden="true">
        {person.name.charAt(0).toUpperCase()}
      </span>
      <span className={styles.who}>
        <span className={styles.name}>{person.name}</span>
        <span className={styles.summary}>{summary}</span>
      </span>
      <Actions person={person} open={open} onToggle={() => setOpen(!open)} />
      {open && <Panel person={person} actions={actions} />}
    </li>
  );
}
