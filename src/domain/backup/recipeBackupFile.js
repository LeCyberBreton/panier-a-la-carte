import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
} from "./backupFormat.js";
import { parseEnvelope } from "./parseEnvelope.js";
import { planImport } from "./planImport.js";

/** Value of the "type" field of a file that holds the recipes alone (3.9). */
export const RECIPE_BACKUP_TYPE = "recipes";

const TABLES = ["recipe", "customIngredient"];

/**
 * The records a backup of the recipes holds: every recipe, suspended, third
 * party and deleted ones included, and the user's own ingredients they use
 * (SAV-01, SAV-02). No profile, journal or price.
 * @param {Record<string, object[]>} all Every record of the device.
 * @returns {{recipe: object[], customIngredient: object[]}} The records.
 */
export function recipeTables(all) {
  const recipes = all.recipe ?? [];
  const used = new Set(
    recipes.flatMap((recipe) => recipe.lines.map((line) => line.ingredientId)),
  );
  const own = (all.customIngredient ?? []).filter(
    (record) => record.baseId === null && used.has(record.id),
  );
  return { recipe: recipes, customIngredient: own };
}

/**
 * Wraps the recipes in the file envelope.
 * @param {Record<string, object[]>} all Every record of the device.
 * @param {string} exportedAt When the file is made, ISO 8601.
 * @returns {object} The object to write as JSON.
 */
export function buildRecipeBackup(all, exportedAt) {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    type: RECIPE_BACKUP_TYPE,
    exportedAt,
    tables: recipeTables(all),
  };
}

const NAMES = { fr: "recettes-sauvegarde", en: "recipes-backup" };

/**
 * Names the file after the day it is made (SAV-03).
 * @param {Date} date The day, in local time.
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {string} For example "recettes-sauvegarde-2026-11-28.json.txt".
 */
export function recipeBackupFileName(date, language) {
  const two = (number) => String(number).padStart(2, "0");
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return `${NAMES[language] ?? NAMES.en}-${day}.json.txt`;
}

/**
 * Reads a backup of the recipes, checking everything before any write
 * (SAV-11, JSN-10 to JSN-15).
 * @param {string} text The content of the file.
 * @returns {{ok: true, backup: {exportedAt: string, tables: object}} |
 *   {ok: false, error: {code: string, detail?: string}}}
 */
export function parseRecipeBackup(text) {
  const result = parseEnvelope(text, {
    type: RECIPE_BACKUP_TYPE,
    maxBytes: MAX_BACKUP_BYTES,
    tableNames: TABLES,
  });
  if (!result.ok) {
    return result;
  }
  const { file, tables } = result;
  return { ok: true, backup: { exportedAt: file.exportedAt, tables } };
}

/**
 * Works out what restoring the recipes would change (SAV-12, SAV-13): the
 * recipes are merged or replaced, the user's own ingredients always merged,
 * so that none is lost. The summary counts the recipes.
 * @param {Record<string, object[]>} local Every record of the device.
 * @param {{recipe: object[], customIngredient: object[]}} incoming The file.
 * @param {"merge"|"replace"} mode Merge by identifier, or replace the recipes.
 * @returns {object} A plan, as `planImport` gives.
 */
export function planRecipeImport(local, incoming, mode) {
  const recipes = planImport(
    { recipe: local.recipe ?? [] },
    { recipe: incoming.recipe },
    mode,
  );
  const own = planImport(
    { customIngredient: local.customIngredient ?? [] },
    { customIngredient: incoming.customIngredient },
    "merge",
  );
  return {
    tables: { ...recipes.tables, ...own.tables },
    summary: recipes.summary,
    isEmpty: recipes.isEmpty && own.isEmpty,
  };
}
