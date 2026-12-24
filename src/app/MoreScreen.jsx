import { useTranslation } from "react-i18next";

import { Icon } from "../ui/Icon.jsx";
import {
  AisleVegetables,
  Download,
  NotebookPen,
  Save,
  Settings,
  Store,
  TrendingDown,
  Users,
} from "../ui/icons/index.js";
import styles from "./MoreScreen.module.css";

// Each part, its address, its icon and its colour, and the storage without
// which it has nothing to show.
const PARTS = [
  ["household", "#/household", Users, "household"],
  ["journal", "#/journal", NotebookPen, "journal"],
  ["prices", "#/prices", TrendingDown, "recipes", "shopping"],
  ["foods", "#/ingredients", AisleVegetables, "menus", "ingredients"],
  ["stores", "#/household/stores", Store, "shopping", "shopping"],
  ["receive", "#/receive", Download, "shopping", "shopping"],
  ["backup", "#/household/backup", Save, "household", "backup"],
  ["settings", "#/household/settings", Settings, "settings"],
];

/**
 * "More": what is used now and then, one tile each (A13, P13), so that the
 * bar keeps to what is used every week.
 * @param {{storage: object}} props The repositories, null without storage.
 */
export function MoreScreen({ storage }) {
  const { t } = useTranslation();
  const shown = PARTS.filter(([, , , , needs]) => !needs || storage[needs]);
  return (
    <>
      <h1>{t("nav.more")}</h1>
      <ul className={styles.tiles}>
        {shown.map(([name, href, icon, tone]) => (
          <li key={name}>
            <a className={styles.tile} href={href}>
              <span className={`${styles.icon} ${styles[tone]}`}>
                <Icon glyph={icon} />
              </span>
              {t(`more.${name}`)}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
