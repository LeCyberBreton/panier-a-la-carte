import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { LinkCard } from "../../ui/components/Card.jsx";
import { EmptyState } from "../../ui/components/EmptyState.jsx";
import {
  AisleVegetables,
  ChevronRight,
  Download,
  ShoppingBasket,
  TrendingDown,
} from "../../ui/icons/index.js";
import { Icon } from "../../ui/Icon.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { ListProgress } from "./ListProgress.jsx";
import { useListItems } from "./useListItems.js";
import { NewList } from "./NewList.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";
import { useRemoval } from "./useRemoval.js";
import { useResource } from "./useResource.js";

// Each list says in words what is left to buy (SIM-04).
function ListRow({ list, items, onRemove }) {
  const { t } = useTranslation();
  return (
    <li className={parts.listCard}>
      <a className={parts.listLink} href={`#/shopping/${list.id}`}>
        {list.name}
        <Icon glyph={ChevronRight} />
      </a>
      {items && <ListProgress items={items} />}
      {items?.length === 0 && (
        <p className={styles.store}>{t("shopping.noItem")}</p>
      )}
      <IconAction
        kind="remove"
        className={parts.listRemove}
        label={t("shopping.removeNamed", { name: list.name })}
        onClick={onRemove}
      />
    </li>
  );
}

function Lists({ lists, label, counts, onRemove }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {lists.map((list) => (
        <ListRow
          key={list.id}
          list={list}
          items={counts?.[list.id]}
          onRemove={() => onRemove(list)}
        />
      ))}
    </ul>
  );
}

// The screens reached from here: prices, ingredients, a received list.
function Entries() {
  const { t } = useTranslation();
  return (
    <>
      <LinkCard href="#/prices" icon={TrendingDown} data-tour="lists-prices">
        {t("catalogue.title")}
      </LinkCard>
      <LinkCard href="#/ingredients" icon={AisleVegetables}>
        {t("ingredients.title")}
      </LinkCard>
      <ButtonLink href="#/receive" icon={Download} data-tour="lists-receive">
        {t("receive.enter")}
      </ButtonLink>
    </>
  );
}

function ClosedLists({ lists, onRemove }) {
  const { t } = useTranslation();
  if (lists.length === 0) {
    return null;
  }
  const label = t("shopping.closedLists");
  return (
    <>
      <h2>{label}</h2>
      <Lists lists={lists} label={label} onRemove={onRemove} />
    </>
  );
}

// A new list opens at once where items are added, ready for its first items (P12).
const openNew = (lists, run) => async (name) => {
  let created = null;
  const kept = await run(async () => {
    created = await lists.create(name);
  });
  if (kept && created) {
    window.location.hash = `#/shopping/${created.id}/add`;
  }
};

/**
 * Every shopping list, and the way to create one (CRS-09). Closed lists are
 * kept apart (CRS-50).
 * @param {{lists: object, items: object,
 *   tourEntry?: import("react").ReactNode}} props The list and item
 *   repositories, and the entry of the guided tour.
 */
export function ListsScreen({ lists, items, tourEntry }) {
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => lists.all(), [lists]));
  const { value: all, loaded, error, run } = resource;
  const counts = useListItems(items, all);
  const { removed, remove, undo } = useRemoval(lists, run);
  const isClosed = (list) => list.state === "closed";

  return (
    <>
      {tourEntry}
      <h1>{t("shopping.title")}</h1>
      <Lead>{t("shopping.lead")}</Lead>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && all.length === 0 && (
        <EmptyState icon={ShoppingBasket}>{t("shopping.empty")}</EmptyState>
      )}
      <Lists
        lists={all?.filter((list) => !isClosed(list)) ?? []}
        label={t("shopping.lists")}
        counts={counts}
        onRemove={remove}
      />
      <Entries />
      <ClosedLists lists={all?.filter(isClosed) ?? []} onRemove={remove} />
      <UndoNotice
        message={removed && t("shopping.listRemoved", { name: removed.name })}
        action={t("shopping.undo")}
        onUndo={undo}
      />
      <NewList onCreate={openNew(lists, run)} />
    </>
  );
}
