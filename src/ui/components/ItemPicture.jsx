import { Icon } from "../Icon.jsx";
import * as icons from "../icons/index.js";
import styles from "./ItemPicture.module.css";

const SIZES = { s: styles.small, m: "", l: styles.large };

// The aisle "meatFish" is drawn by AisleMeatFish.
const aisleIcon = (key) =>
  icons[`Aisle${key.charAt(0).toUpperCase()}${key.slice(1)}`];

const AISLE_TONES = new Set([
  "vegetables",
  "bakery",
  "meatFish",
  "chilled",
  "frozen",
  "savoury",
  "sweet",
  "drinks",
  "hygiene",
  "household",
]);

/**
 * The colours of an aisle (C3, COL-03), as custom properties for a style:
 * --aisle, its pale ground, and --aisle-ink. An unknown aisle is "other".
 * The name of the aisle is always written beside them (DSG-05).
 * @param {string|null|undefined} aisle The code of the aisle.
 * @returns {Record<string, string>}
 */
export function aisleTone(aisle) {
  const known = AISLE_TONES.has(aisle) ? aisle : "other";
  const name = known.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  return {
    "--aisle": `var(--color-aisle-${name})`,
    "--aisle-ink": `var(--color-aisle-${name}-ink)`,
  };
}

/**
 * The drawing of a shopping item in its tile (SIM-01): the drawing of the item
 * when it is known, else that of its aisle, else a basket. It is decoration:
 * the name of the item is always written next to it.
 * @param {{picture?: string|null, aisle?: string|null,
 *   size?: "s"|"m"|"l"}} props The drawing found for the item, its aisle, and
 *   the size of the tile.
 */
export function ItemPicture({ picture, aisle, size = "m" }) {
  const drawn = picture ? icons.FOOD_ICONS[picture] : undefined;
  const glyph = drawn ?? (aisle && aisleIcon(aisle)) ?? icons.ShoppingBasket;
  return (
    <span
      className={`${styles.tile} ${SIZES[size]}`}
      data-drawn={drawn ? "item" : "aisle"}
      style={aisle ? aisleTone(aisle) : undefined}
    >
      <Icon glyph={glyph} />
    </span>
  );
}
