/**
 * What a replacement does in a dish (SUB-02). The same codes as the column
 * `role` of `catalog/substitutions.csv`.
 */
export const ROLES = [
  "aromatic",
  "binder",
  "starch",
  "fat",
  "sweetener",
  "dairy",
  "protein",
  "other",
];

/** Tells whether a text is a known role. */
export const isRole = (role) => ROLES.includes(role);
