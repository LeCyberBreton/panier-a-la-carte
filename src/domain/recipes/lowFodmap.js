// The FODMAP sub-groups, in the order of the acronym: oligosaccharides,
// disaccharides, monosaccharides, polyols.
export const FODMAP_SUBGROUPS = [
  "fructans",
  "gos",
  "lactose",
  "fructose",
  "sorbitol",
  "mannitol",
];

/**
 * The labels of a recipe of the project designed low in some sub-groups
 * (R10): "lowFodmap" when it is low in all of them, otherwise one label per
 * sub-group. A declaration, never a verdict.
 * @param {string[]|undefined} lowIn The sub-groups declared.
 * @returns {string[]} Label codes, such as "lowFodmap" or "low.fructans".
 */
export function lowFodmapLabels(lowIn) {
  if (!Array.isArray(lowIn)) {
    return [];
  }
  const held = FODMAP_SUBGROUPS.filter((code) => lowIn.includes(code));
  if (held.length === FODMAP_SUBGROUPS.length) {
    return ["lowFodmap"];
  }
  return held.map((code) => `low.${code}`);
}
