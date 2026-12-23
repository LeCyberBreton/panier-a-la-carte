import { useSyncExternalStore } from "react";

import { parseRoute } from "./route.js";

function subscribe(listener) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

/** @returns {ReturnType<typeof parseRoute>} The screen in the address. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return parseRoute(hash);
}
