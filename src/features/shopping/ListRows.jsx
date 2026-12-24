import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { ChevronRight } from "../../ui/icons/index.js";
import { ListProgress } from "./ListProgress.jsx";
import parts from "./Parts.module.css";
import { StartLink } from "./StartLink.jsx";
import styles from "./Shopping.module.css";

// Each list says in words what is left to buy (SIM-04), and starts the shopping
// in one tap; the first one stands out.
function ListRow({ list, items, start, onRemove }) {
  const { t } = useTranslation();
  return (
    <li className={parts.listCard}>
      <a className={parts.listLink} href={`#/shopping/${list.id}`}>
        {list.name}
        <Icon glyph={ChevronRight} />
      </a>
      <div className={parts.bar}>
        <div className={parts.state}>
          {items && <ListProgress quiet items={items} />}
          {items?.length === 0 && (
            <p className={styles.store}>{t("shopping.noItem")}</p>
          )}
        </div>
        <IconAction
          kind="remove"
          label={t("shopping.removeNamed", { name: list.name })}
          onClick={onRemove}
        />
      </div>
      {start && items?.length > 0 && (
        <StartLink
          listId={list.id}
          variant={start}
          label={t("shopping.startNamed", { name: list.name })}
        />
      )}
    </li>
  );
}

/**
 * Lists to open, one card each, with what is left to buy on each.
 * @param {{lists: object[], label: string, counts?: Record<string, object[]>,
 *   startable?: boolean, onRemove: (list: object) => void}} props The lists,
 *   their name for screen readers, the items of each list if known, whether
 *   the shopping can start from here, and how to delete one.
 */
export function ListRows({ lists, label, counts, startable, onRemove }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {lists.map((list, index) => (
        <ListRow
          key={list.id}
          list={list}
          items={counts?.[list.id]}
          start={startable && (index === 0 ? "primary" : "secondary")}
          onRemove={() => onRemove(list)}
        />
      ))}
    </ul>
  );
}
