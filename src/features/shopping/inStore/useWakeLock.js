import { useEffect, useState } from "react";

/**
 * Keeps the screen on while shopping or cooking, where the browser allows it
 * (CRS-35). The
 * browser lets go of the lock when the page is hidden: it is asked again.
 * @param {boolean} [wanted] The choice to start from.
 * @returns {{supported: boolean, on: boolean,
 *   setOn: (on: boolean) => void}} Whether it can be done, and the choice. The
 *   choice turns itself off when the browser refuses.
 */
export function useWakeLock(wanted = true) {
  const supported = "wakeLock" in navigator;
  const [on, setOn] = useState(wanted);

  useEffect(() => {
    if (!supported || !on) {
      return undefined;
    }
    let lock = null;
    let left = false;
    const request = async () => {
      if (document.visibilityState !== "visible") {
        return;
      }
      try {
        lock = await navigator.wakeLock.request("screen");
      } catch {
        setOn(false);
      }
      if (left) {
        lock?.release();
      }
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, [supported, on]);

  return { supported, on, setOn };
}
