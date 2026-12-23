const sample = () => new File(["{}"], "list.json.txt", { type: "text/plain" });

/**
 * What this browser can do to send a list: only usable buttons are shown
 * (see 3.2).
 * @returns {{shareFile: boolean, copy: boolean}} Whether a file can go through
 *   the share menu, and whether text can be copied.
 */
export function shareCapabilities() {
  const shareFile =
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [sample()] });
  return {
    shareFile: Boolean(shareFile),
    copy: typeof navigator.clipboard?.writeText === "function",
  };
}
