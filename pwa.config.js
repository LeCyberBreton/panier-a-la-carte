// Installation and offline settings, read by vite-plugin-pwa.
const CACHE_PREFIX = "pac";
// The background colour of the light theme (src/ui/theme/tokens.css).
const THEME_COLOR = "#fff7ec";

function icon(src, purpose) {
  return { src, purpose, sizes: "any", type: "image/svg+xml" };
}

export const pwaOptions = {
  // A new version waits until the user accepts it.
  registerType: "prompt",
  // The precache already lists the icons through its file patterns.
  includeManifestIcons: false,
  manifest: {
    id: "/",
    name: "Panier à la carte",
    short_name: "Panier",
    description: "Du menu au ticket de caisse : planifiez, cochez, comparez.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: THEME_COLOR,
    background_color: THEME_COLOR,
    icons: [icon("icon.svg", "any"), icon("icon-maskable.svg", "maskable")],
  },
  workbox: {
    // Cache names start with this prefix, then "-precache-" (STO-10). Keep it
    // in line with STORAGE_PREFIX in src/data/db/schema.js.
    cacheId: CACHE_PREFIX,
    // licences.txt is linked from the about section, also offline.
    globPatterns: ["**/*.{js,css,html,svg}", "licences.txt"],
    // Only useful for caches left by old Workbox versions, which a new
    // application does not have. It matches cache names without checking the
    // prefix, so it could delete caches that are not ours.
    cleanupOutdatedCaches: false,
  },
};
