import {
  buildRecipeBackup,
  recipeBackupFileName,
} from "../../../domain/backup/recipeBackupFile.js";
import { downloadText } from "../../backup/downloadText.js";
import { shareCapabilities } from "../../sharing/capabilities.js";

/**
 * Saves the recipes to a dated file: through the share menu when the browser
 * sends files (SAV-04), otherwise as a download (SAV-05). The date is kept,
 * to remind the next backup (SAV-06).
 * @param {{backup: object, settings: object, language: string,
 *   now?: Date}} options The repositories, the language of the file name,
 *   and the time of the backup.
 * @returns {Promise<{how: "shared"|"downloaded", name: string}>} How the
 *   file left, and its name.
 */
export async function saveRecipes({
  backup,
  settings,
  language,
  now = new Date(),
}) {
  const file = buildRecipeBackup(await backup.readAll(), now.toISOString());
  const text = JSON.stringify(file, null, 2);
  const name = recipeBackupFileName(now, language);
  let how = "downloaded";
  if (shareCapabilities().shareFile) {
    const shared = new File([text], name, { type: "text/plain" });
    await navigator.share({ files: [shared] });
    how = "shared";
  } else {
    downloadText(name, text);
  }
  await settings.setRecipeBackupAt(now.toISOString());
  return { how, name };
}
