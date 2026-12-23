import { useCallback } from "react";

import { useResource } from "../shopping/useResource.js";
import { PriceEntrySetting } from "./PriceEntrySetting.jsx";

/**
 * The setting of the price entry, read from and saved to the device (ALG-03).
 * @param {{settings: {getPriceEntry: Function,
 *   setPriceEntry: Function}}} props The settings repository.
 */
export function StoredPriceEntry({ settings }) {
  const load = useCallback(() => settings.getPriceEntry(), [settings]);
  const { value, loaded, error, run } = useResource(load);
  return (
    <PriceEntrySetting
      on={loaded ? value : true}
      onChange={(on) => run(() => settings.setPriceEntry(on))}
      failed={Boolean(error)}
    />
  );
}
