import {
  buildSharedList,
  sharedListFileName,
} from "../../domain/sharing/sharedList.js";
import { downloadText } from "../backup/downloadText.js";

/**
 * The ways to send a list: a downloaded file (JSN-01), the share menu
 * (JSN-02) and a copied text (JSN-07).
 * @param {{read: (listId: string) => Promise<object|null>}} sharing The
 *   repository of shared lists.
 * @param {string} listId The list to send.
 * @param {() => Date} [clock] The date of the file, replaced in tests.
 * @returns {Record<"download"|"share"|"copy", () => Promise<string>>} Each way
 *   resolves with the name of the file, or nothing for the copy.
 */
export function createSender(sharing, listId, clock = () => new Date()) {
  const make = async () => {
    const content = await sharing.read(listId);
    if (!content) {
      throw new Error("The list no longer exists");
    }
    const now = clock();
    const text = JSON.stringify(
      buildSharedList(content, now.toISOString()),
      null,
      2,
    );
    return { text, name: sharedListFileName(now) };
  };
  return {
    async download() {
      const { text, name } = await make();
      downloadText(name, text);
      return name;
    },
    async share() {
      const { text, name } = await make();
      const file = new File([text], name, { type: "text/plain" });
      await navigator.share({ files: [file] });
      return name;
    },
    async copy() {
      const { text } = await make();
      await navigator.clipboard.writeText(text);
      return "";
    },
  };
}
