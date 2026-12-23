import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Where the notices are served, linked from the about section. */
export const NOTICES_FILE = "licences.txt";

/**
 * Packages whose code reaches users without going through the Vite bundle:
 * Workbox builds the service worker from the first four, and vite-plugin-pwa
 * writes the code that registers it.
 */
export const EXTRA_PACKAGES = [
  "workbox-core",
  "workbox-precaching",
  "workbox-routing",
  "workbox-strategies",
  "vite-plugin-pwa",
];

const PACKAGE_PATH = /^(.*[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+)/;
const LICENCE_FILE = /^(licen[cs]e|copying)(\.|$)/i;
const NOTICE_FILE = /^notice(\.|$)/i;

/**
 * Returns the folder of the npm package a module comes from, or null.
 * @param {string} moduleId The id of a module in the bundle.
 * @returns {string|null} The package folder.
 */
export function packageFolder(moduleId) {
  return PACKAGE_PATH.exec(moduleId.replace(/^\0/, ""))?.[1] ?? null;
}

function readFirst(folder, pattern) {
  const name = readdirSync(folder).find((file) => pattern.test(file));
  return name ? readFileSync(join(folder, name), "utf8").trim() : null;
}

/**
 * Reads what the notices need from a package folder.
 * @param {string} folder The package folder.
 * @returns {{name: string, version: string, licence: string,
 *   text: string|null, notice: string|null}} The package and its texts.
 */
export function readPackage(folder) {
  const info = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
  return {
    name: info.name,
    version: info.version,
    licence: info.license,
    text: readFirst(folder, LICENCE_FILE),
    notice: readFirst(folder, NOTICE_FILE),
  };
}

/**
 * Writes the notices: for each package, its licence text and, for
 * Apache-2.0, its NOTICE file, as these licences require.
 * @param {ReturnType<typeof readPackage>[]} packages The shipped packages.
 * @returns {string} The text of the notices file.
 */
export function noticesText(packages) {
  const sorted = [...packages].sort((a, b) => a.name.localeCompare(b.name));
  const parts = sorted.map((item) =>
    [
      `${item.name} ${item.version} (${item.licence})`,
      item.text,
      item.notice && `NOTICE\n\n${item.notice}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  const header =
    "Panier à la carte ships the following libraries. " +
    "Their licences and notices follow.";
  return `${[header, ...parts].join(`\n\n${"=".repeat(72)}\n\n`)}\n`;
}

/**
 * Writes licences.txt next to the application, with the licence of every
 * npm package it ships (LIC-15). The build fails when a package has no
 * licence text.
 * @param {string} root The project folder, where node_modules is.
 * @returns {import("vite").Plugin} The Vite plugin.
 */
export function licenceNotices(root) {
  return {
    name: "licence-notices",
    generateBundle(_, bundle) {
      const folders = new Set(
        EXTRA_PACKAGES.map((name) => join(root, "node_modules", name)),
      );
      for (const chunk of Object.values(bundle)) {
        for (const id of Object.keys(chunk.modules ?? {})) {
          const folder = packageFolder(id);
          if (folder && existsSync(join(folder, "package.json"))) {
            folders.add(folder);
          }
        }
      }
      const packages = [...folders].map(readPackage);
      const missing = packages.filter((item) => !item.text);
      if (missing.length > 0) {
        this.error(`No licence text: ${missing.map((p) => p.name)}`);
      }
      this.emitFile({
        type: "asset",
        fileName: NOTICES_FILE,
        source: noticesText(packages),
      });
    },
  };
}
