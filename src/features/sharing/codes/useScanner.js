import { useEffect, useEffectEvent, useRef, useState } from "react";

import { scan } from "./scan.js";

/** @returns {boolean} Whether the browser gives access to a camera (NAV-01). */
export const canScan = () =>
  typeof navigator.mediaDevices?.getUserMedia === "function";

/**
 * Scans for as long as the component is on the screen.
 * @param {{onList: (bytes: Uint8Array) => void,
 *   onRefused: () => void}} handlers What to do with the whole list, and when
 *   the camera cannot be used.
 * @returns {{videoRef: object, progress: {status: string, got?: number,
 *   total?: number}}} Where to show what the camera sees, and what was read.
 */
export function useScanner({ onList, onRefused }) {
  const videoRef = useRef(null);
  const [progress, setProgress] = useState({ status: "waiting" });
  const complete = useEffectEvent(onList);
  const refused = useEffectEvent(onRefused);

  useEffect(
    () =>
      scan(videoRef.current, {
        onProgress: setProgress,
        onList: (bytes) => complete(bytes),
        onRefused: () => refused(),
      }),
    [],
  );

  return { videoRef, progress };
}
