import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { orderSource } from "../../domain/shopping/storePath.js";
import { Button } from "../../ui/components/Button.jsx";
import styles from "./TripDone.module.css";
import { useResource } from "./useResource.js";

// The order was set by hand: it changes only with a yes, asked once (CRS-28).
function Question({ onAnswer }) {
  const { t } = useTranslation();
  return (
    <div className={styles.path}>
      <p className={`${styles.pathText} ${styles.question}`}>
        <strong>{t("shopping.pathDiffers")}</strong>
        {t("shopping.pathQuestion")}
      </p>
      <Button compact onClick={() => onAnswer("path")}>
        {t("shopping.pathYes")}
      </Button>
      <Button variant="quiet" onClick={() => onAnswer("hand")}>
        {t("shopping.pathNo")}
      </Button>
    </div>
  );
}

/**
 * What a trip that has just ended says about the aisle order of its store: it
 * will follow the path from now on, or the question whether it should.
 * @param {{stores: object, storeId: string}} props The store repository and
 *   the store of the trip.
 */
export function PathNews({ stores, storeId }) {
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => stores.all(), [stores]));
  const { value, error, run } = resource;
  const store = value?.find(({ id }) => id === storeId);
  if (!store) {
    return null;
  }
  const asks = !store.orderBy && orderSource(store) === "hand";
  return (
    <>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {asks && (
        <Question
          onAnswer={(source) => run(() => stores.setOrderBy(storeId, source))}
        />
      )}
      {store.orderBy === "path" && (
        <div className={styles.path}>
          <p className={styles.pathText}>{t("shopping.pathLearned")}</p>
          <a className={styles.pathLink} href="#/household/stores">
            {t("shopping.pathSee")}
          </a>
        </div>
      )}
    </>
  );
}
