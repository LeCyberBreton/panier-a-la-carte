import { useState } from "react";

/**
 * Which screen of the trip shows: its items, its end when some are left, or
 * "All done!", which opens by itself after the last tick (CRS-52). "I forgot
 * something" goes back to the items until another tick.
 * @param {ReturnType<typeof
 *   import("../../../domain/shopping/purchase.js").splitByPurchase>} split The
 *   items of the trip, by what was done with them.
 * @returns {{shown: "all"|"finish"|"items", adding: boolean,
 *   set: (stage: "start"|"adding"|"finish") => void}} The screen, whether it
 *   opens on the quick add, and how to change it.
 */
export function useStage({ toTake, taken, notFound }) {
  const [stage, setStage] = useState("start");
  const all = taken.length > 0 && toTake.length + notFound.length === 0;
  const back = stage === "adding";
  return {
    shown: all && !back ? "all" : stage === "finish" ? "finish" : "items",
    adding: stage === "adding",
    set: setStage,
  };
}
