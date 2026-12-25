import { Trans, useTranslation } from "react-i18next";

import { Fold } from "../../ui/components/Fold.jsx";
import styles from "./Sharing.module.css";

const STEPS = ["send", "receive", "change", "back"];
const NOTES = ["moving", "latest", "deleted", "twice", "far"];

function Lines({ as: List, group, names }) {
  return (
    <List className={styles.help}>
      {names.map((name) => (
        <li key={name}>
          <Trans
            i18nKey={`share.sync.${group}.${name}`}
            components={{ b: <strong /> }}
          />
        </li>
      ))}
    </List>
  );
}

/**
 * How to keep the same list on two phones, folded: nothing travels by itself,
 * so the list goes one way, then the other (JSN-52). Shown where a list is
 * sent and where it was just received.
 */
export function SyncHelp() {
  const { t } = useTranslation();
  return (
    <Fold title={t("share.sync.title")}>
      <p>{t("share.sync.intro")}</p>
      <Lines as="ol" group="steps" names={STEPS} />
      <h3>{t("share.sync.notesTitle")}</h3>
      <Lines as="ul" group="notes" names={NOTES} />
    </Fold>
  );
}
