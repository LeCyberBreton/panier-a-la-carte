import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { ChevronRight } from "../../ui/icons/index.js";
import { ListProgress } from "./ListProgress.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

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

/**
 * Lists to open, one card each, with what is left to buy on each.
 * @param {{lists: object[], label: string, counts?: Record<string, object[]>,
 *   onRemove: (list: object) => void}} props The lists, their name for screen
 *   readers, the items of each list if known, and how to delete one.
 */
export function ListRows({ lists, label, counts, onRemove }) {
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
