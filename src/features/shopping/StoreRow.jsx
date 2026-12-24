import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ORDER_SOURCES, orderSource } from "../../domain/shopping/storePath.js";
import { Choices } from "../../ui/components/Choices.jsx";
import { AisleOrder } from "./AisleOrder.jsx";
import { NameForm } from "./NameForm.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

function StoreButton({ name, store, onClick, expanded }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={t(`stores.${name}Named`, { name: store.name })}
      aria-expanded={expanded}
      onClick={onClick}
    >
      {t(`stores.${name}`)}
    </button>
  );
}

// Who sets the order, then the order itself, which can always be corrected.
function Order({ store, onOrderBy, onMove }) {
  const { t } = useTranslation();
  return (
    <div className={parts.order}>
      <Choices
        label={t("stores.orderBy")}
        options={ORDER_SOURCES.map((value) => ({
          value,
          label: t(`stores.by.${value}`),
        }))}
        value={orderSource(store)}
        onChange={onOrderBy}
      />
      <AisleOrder store={store} onMove={onMove} />
    </div>
  );
}

/**
 * One store: its name, its aisle order and its removal.
 * @param {{store: object, onRename: (name: string) => void,
 *   onMove: (aisle: string, step: -1|1) => void,
 *   onOrderBy: (source: "path"|"hand") => void,
 *   onRemove: () => void}} props The store and what can be done with it.
 */
export function StoreRow({ store, onRename, onMove, onOrderBy, onRemove }) {
  const { t } = useTranslation();
  // At most one of the two panels is open: "order", "rename" or none.
  const [panel, setPanel] = useState(null);
  const toggle = (name) => setPanel(panel === name ? null : name);
  const button = { store };
  return (
    <li className={styles.row}>
      <span className={parts.storeName}>{store.name}</span>
      <StoreButton
        {...button}
        name="order"
        expanded={panel === "order"}
        onClick={() => toggle("order")}
      />
      <StoreButton
        {...button}
        name="rename"
        expanded={panel === "rename"}
        onClick={() => toggle("rename")}
      />
      <StoreButton {...button} name="remove" onClick={onRemove} />
      {panel === "rename" && (
        <NameForm
          label={t("stores.name")}
          action={t("shopping.confirm")}
          missingMessage={t("stores.missingName")}
          initial={store.name}
          onSubmit={(name) => {
            setPanel(null);
            onRename(name);
          }}
        />
      )}
      {panel === "order" && <Order {...{ store, onOrderBy, onMove }} />}
    </li>
  );
}
