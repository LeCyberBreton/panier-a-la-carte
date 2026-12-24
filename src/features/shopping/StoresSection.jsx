import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { NameForm } from "./NameForm.jsx";
import styles from "./Shopping.module.css";
import { StoreRow } from "./StoreRow.jsx";
import { useRemoval } from "./useRemoval.js";
import { useResource } from "./useResource.js";

// What each row does to its store, by the name of the change.
const changesOf =
  (stores, run) =>
  (store, action) =>
  (...values) =>
    run(() => stores[action](store.id, ...values));

/**
 * The stores, and the order of the aisles in each of them (CRS-20, CRS-21).
 * @param {{stores: object, titled?: boolean}} props The store repository,
 *   and whether to show the title: not when the screen has it already.
 */
export function StoresSection({ stores, titled = true }) {
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => stores.all(), [stores]));
  const { value: all, loaded, error, run } = resource;
  const { removed, remove, undo } = useRemoval(stores, run);
  const change = changesOf(stores, run);

  return (
    <section>
      {titled && <h2>{t("stores.title")}</h2>}
      <NameForm
        label={t("stores.new")}
        action={t("stores.add")}
        missingMessage={t("stores.missingName")}
        onSubmit={(name) => run(() => stores.create(name))}
      />
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && all.length === 0 && <p>{t("stores.empty")}</p>}
      <ul className={styles.list} aria-label={t("stores.title")}>
        {all?.map((store) => (
          <StoreRow
            key={store.id}
            store={store}
            onRename={change(store, "rename")}
            onMove={change(store, "moveAisle")}
            onOrderBy={change(store, "setOrderBy")}
            onRemove={() => remove(store)}
          />
        ))}
      </ul>
      <UndoNotice
        message={removed && t("stores.removed", { name: removed.name })}
        action={t("shopping.undo")}
        onUndo={undo}
      />
    </section>
  );
}
