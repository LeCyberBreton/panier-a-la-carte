import { useTranslation } from "react-i18next";

import shopping from "../../shopping/Shopping.module.css";

const COUNTS = ["new", "changed", "deleted", "kept", "duplicate", "updated"];

/**
 * What the last step came to: merged, undone, or why nothing was read.
 * @param {{state: object}} props The state of useReceive.
 */
export function ReceiveOutcome({ state }) {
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
