import { useEffect, useState } from "react";

import { buildSharedList } from "../../../domain/sharing/sharedList.js";
import { canCompress } from "./compress.js";
import { drawCode } from "./drawCode.js";
import { listToFrames } from "./listCodes.js";

// How long each code stays. No more than three changes a second: faster
// flashes can harm (WCAG 2.3.1).
const FRAME_MS = 340;

async function makeCodes(sharing, listId) {
  const content = await sharing.read(listId);
  if (!content || !canCompress()) {
    return { state: "failed" };
  }
  const file = buildSharedList(content, new Date().toISOString());
  const frames = await listToFrames(file);
  return frames
    ? { state: "ready", codes: frames.map(drawCode) }
    : { state: "tooLong" };
}

/**
 * The code of a list, or its codes in turn when one is not enough.
 * @param {{read: (listId: string) => Promise<object|null>}} sharing The
 *   repository of shared lists.
 * @param {string} listId The list to send.
 * @returns {{state: "loading"|"ready"|"tooLong"|"failed",
 *   code?: {size: number, path: string}, several: boolean}} The code to show
 *   now, and whether others follow it.
 */
export function useListCode(sharing, listId) {
  const [made, setMade] = useState({ state: "loading" });
  const [turn, setTurn] = useState(0);
  const total = made.codes?.length ?? 0;

  useEffect(() => {
    let current = true;
    makeCodes(sharing, listId).then(
      (value) => current && setMade(value),
      () => current && setMade({ state: "failed" }),
    );
    return () => {
      current = false;
    };
  }, [sharing, listId]);

  useEffect(() => {
    if (total < 2) {
      return undefined;
    }
    const timer = setInterval(() => setTurn((now) => now + 1), FRAME_MS);
    return () => clearInterval(timer);
  }, [total]);

  return {
    state: made.state,
    code: made.codes?.[turn % total],
    several: total > 1,
  };
}
