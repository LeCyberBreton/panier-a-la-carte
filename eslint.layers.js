// Which layers each layer must not import (see the architecture rules).
const FORBIDDEN_LAYERS = {
  domain: ["app", "data", "features", "ui", "i18n"],
  data: ["app", "features", "ui", "i18n"],
  features: ["app"],
  ui: ["app", "data", "domain", "features"],
  i18n: ["app", "data", "domain", "features", "ui"],
};

// Calculations in the domain layer stay independent of the interface.
const FORBIDDEN_PACKAGES = {
  domain: ["react", "react-dom", "react-i18next", "i18next"],
};

// Icons are shown in one way only (DSG-10): the library is reached through
// src/ui/icons, and through the Icon component.
const ICONS = "src/ui/icons/**/*.{js,jsx}";
const ICON_LIBRARY = {
  name: "lucide-react",
  message: "Import icons from src/ui/icons and show them with Icon.",
};

function restrictionFor(layer, forbidden, withLibrary = true) {
  const message = `The "${layer}" layer must not import this module.`;
  const patterns = [{ regex: `(^|/)(${forbidden.join("|")})(/|$)`, message }];
  const paths = (FORBIDDEN_PACKAGES[layer] ?? []).map((name) => ({
    name,
    message,
  }));
  if (withLibrary) paths.push(ICON_LIBRARY);
  return {
    files: [`src/${layer}/**/*.{js,jsx}`],
    rules: { "no-restricted-imports": ["error", { paths, patterns }] },
  };
}

export const layerRules = [
  ...Object.entries(FORBIDDEN_LAYERS).map(([layer, forbidden]) =>
    restrictionFor(layer, forbidden),
  ),
  { ...restrictionFor("ui", FORBIDDEN_LAYERS.ui, false), files: [ICONS] },
];
