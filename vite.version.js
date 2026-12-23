import { SCHEMA_VERSIONS } from "./src/data/db/schema.js";

/**
 * Writes version.json next to the application. The deployment reads it to
 * refuse an older database schema (LIV-07) and to check what is online.
 * @param {string} version The application version.
 * @param {string} mode The build mode: preproduction, production...
 * @returns {import("vite").Plugin} The Vite plugin.
 */
export function versionFile(version, mode) {
  const schemaVersion = SCHEMA_VERSIONS.at(-1).version;
  return {
    name: "version-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: `${JSON.stringify({ version, schemaVersion, mode })}\n`,
      });
    },
  };
}
