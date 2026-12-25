import { Trans, useTranslation } from "react-i18next";

import { useWakeLock } from "../../shopping/inStore/useWakeLock.js";
import styles from "./Codes.module.css";
import { useListCode } from "./useListCode.js";

/**
 * The code of a list, to show to the camera of another phone (JSN-50). The
 * screen stays on meanwhile, where the browser allows it.
 * @param {{sharing: object, listId: string}} props The repository of shared
 *   lists and the list.
 */
export function ListCode({ sharing, listId }) {
  const { t } = useTranslation();
  const { state, code, several } = useListCode(sharing, listId);
  useWakeLock();
  if (state === "tooLong" || state === "failed") {
    return <p role="status">{t(`share.code.${state}`)}</p>;
  }
  return (
    <>
      <p>{t("share.code.show")}</p>
      <div className={styles.code} aria-busy={state === "loading"}>
        {code && (
          <svg
            role="img"
            aria-label={t("share.code.name")}
            viewBox={`0 0 ${code.size} ${code.size}`}
            shapeRendering="crispEdges"
          >
            <path d={code.path} />
          </svg>
        )}
      </div>
      {several && <p>{t("share.code.moving")}</p>}
      <p className={styles.where}>
        <Trans i18nKey="share.code.where" components={{ b: <strong /> }} />
      </p>
    </>
  );
}
