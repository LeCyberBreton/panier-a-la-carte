import { createLucideIcon } from "lucide-react";

import drawings from "./foodDrawings.json";

// Drawings of shopping items (SIM-01, SIM-02), drawn for the project on the
// grid of the library and kept in foodDrawings.json. Their colours are tokens
// of the theme ("orange" is --color-food-orange): each drawing follows the
// light and the dark theme.

// One element of a drawing, with its colours read from the theme.
function part([tag, { fill, stroke, strokeWidth, ...shape }], index) {
  const style = {
    fill: fill && `var(--color-food-${fill})`,
    stroke: stroke && `var(--color-food-${stroke})`,
    strokeWidth,
  };
  return [tag, { ...shape, style, key: `${tag}${index}` }];
}

/**
 * The drawings of items, by name ("carrot", "milk"…), as icon components used
 * like those of the library.
 * @type {Object<string, import("react").ElementType>}
 */
export const FOOD_ICONS = Object.fromEntries(
  Object.entries(drawings).map(([name, parts]) => [
    name,
    createLucideIcon(`food-${name}`, parts.map(part)),
  ]),
);
