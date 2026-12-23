import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

import packageInfo from "./package.json" with { type: "json" };
import { pwaOptions } from "./pwa.config.js";
import { licenceNotices } from "./vite.licences.js";
import { versionFile } from "./vite.version.js";

// Vite and Vitest only read the default export of their configuration file.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    VitePWA(pwaOptions),
    versionFile(packageInfo.version, mode),
    licenceNotices(import.meta.dirname),
  ],
  define: { __APP_VERSION__: JSON.stringify(packageInfo.version) },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.js"],
    include: ["src/**/*.test.{js,jsx}", "vite.*.test.js"],
  },
}));
