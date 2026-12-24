import { useTranslation } from "react-i18next";

import { BackLink } from "../../../ui/components/BackLink.jsx";
import shopping from "../../shopping/Shopping.module.css";
import { ReceivePreview } from "./ReceivePreview.jsx";
import styles from "./Receive.module.css";
import { SourceInput } from "./SourceInput.jsx";
import { useReceive } from "./useReceive.js";

const COUNTS = ["new", "changed", "deleted", "kept", "duplicate", "updated"];

function Outcome({ state }) {
  const { t } = useTranslation();
  if (state.step === "undone") {
    return <p>{t("receive.undone")}</p>;
  }
  if (state.step === "error") {
    const { code, detail } = state.error;
    return (
      <p role="alert">
        {t(`receive.error.${code}`, { detail })} {t("receive.error.unchanged")}
      </p>
    );
  }
  if (state.step !== "done") {
    return null;
  }
  return (
    <>
      <p>{t("receive.done")}</p>
      <ul>
        {COUNTS.filter((name) => state.counts[name] > 0).map((name) => (
          <li key={name}>
            {t(`receive.count.${name}`, { count: state.counts[name] })}
          </li>
        ))}
      </ul>
      <a className={shopping.enter} href={`#/shopping/${state.target.id}`}>
        {t("receive.open")}
      </a>
    </>
  );
}

/**
 * Receives a list sent from another phone, line by line (CRS-14).
 * @param {{backup: object}} props The repository that reads and writes.
 */
export function ReceiveScreen({ backup }) {
  const { t } = useTranslation();
  const flow = useReceive(backup);
  const { state } = flow;
  return (
    <>
      <BackLink href="#/more">{t("nav.more")}</BackLink>
      <h1>{t("receive.title")}</h1>
      {state.step === "preview" ? (
        <ReceivePreview
          preview={state}
          onChange={flow.update}
          onMerge={flow.merge}
          onCancel={flow.reset}
        />
      ) : (
        <>
          <SourceInput onFile={flow.checkFile} onText={flow.check} />
          <div role="status">
            <Outcome state={state} />
          </div>
        </>
      )}
      {flow.canUndo && state.step !== "preview" && (
        <button type="button" className={styles.button} onClick={flow.undo}>
          {t("receive.undo")}
        </button>
      )}
    </>
  );
}
