import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { Check } from "../../ui/icons/index.js";
import { ItemImage } from "../shopping/ItemImage.jsx";
import tiles from "../shopping/add/Tiles.module.css";
import styles from "./Fridge.module.css";

/**
 * One drawing for each food: a touch ticks it, another takes the tick off.
 * @param {{foods: object[], ticked: string[],
 *   onTick: (keys: string[]) => void}} props The foods with their names, the
 *   keys of those ticked, and what a change does.
 */
export function FoodTiles({ foods, ticked, onTick }) {
  const { t } = useTranslation();
  const touch = (key, on) =>
    onTick(on ? ticked.filter((one) => one !== key) : [...ticked, key]);
  return (
    <ul
      className={tiles.tiles}
      aria-label={t("fridge.foods")}
      data-tour="fridge-foods"
    >
      {foods.map(({ key, name, aisle }) => {
        const on = ticked.includes(key);
        return (
          <li key={key}>
            <button
              type="button"
              className={on ? `${tiles.tile} ${tiles.listed}` : tiles.tile}
              aria-pressed={on}
              onClick={() => touch(key, on)}
            >
              <ItemImage item={{ label: name, aisle }} size="l" />
              <span className={`${tiles.name} ${styles.name}`}>{name}</span>
              {on && (
                <span className={`${tiles.badge} ${styles.tick}`}>
                  <Icon glyph={Check} />
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
