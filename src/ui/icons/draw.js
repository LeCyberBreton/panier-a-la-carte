import { createLucideIcon } from "lucide-react";

// Icons drawn for the project (DSG-12) use the grid of the library: 24 units,
// round ends and joins, drawn with the current colour. Each one is marked
// "@__PURE__" where it is made, so that the build leaves out those that no
// screen uses (DSG-11).

/**
 * Makes an icon component from the paths of a drawing.
 * @param {string} name The name of the icon, in kebab case.
 * @param {...string} paths The paths of the drawing.
 * @returns {import("react").ElementType} The icon, used like a library one.
 */
export const icon = (name, ...paths) =>
  createLucideIcon(
    name,
    paths.map((d, index) => ["path", { d, key: `p${index}` }]),
  );
