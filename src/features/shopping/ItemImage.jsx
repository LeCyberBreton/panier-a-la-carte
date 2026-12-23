import { foodOf } from "../../domain/shopping/foods.js";
import { ItemPicture } from "../../ui/components/ItemPicture.jsx";

/**
 * The drawing of an item, found from its label, else from its aisle (SIM-01).
 * @param {{item: {label: string, aisle?: string|null},
 *   size?: "m"|"l"}} props The item and the size of the tile.
 */
export function ItemImage({ item, size }) {
  return (
    <ItemPicture
      picture={foodOf(item.label)?.picture}
      aisle={item.aisle}
      size={size}
    />
  );
}
