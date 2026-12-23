/**
 * How strong the illustrated background of the pages is (FND-05): normal,
 * subtle, or none for a plain screen. Subtle unless the user chooses.
 */
export const BACKDROP_LEVELS = ["normal", "subtle", "none"];

export const DEFAULT_BACKDROP = "subtle";

/**
 * @param {unknown} value A saved value, maybe missing or unknown.
 * @returns {"normal"|"subtle"|"none"} The level to use.
 */
export const backdropOf = (value) =>
  BACKDROP_LEVELS.includes(value) ? value : DEFAULT_BACKDROP;
