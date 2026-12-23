import eslintReact from "@eslint-react/eslint-plugin";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

import { layerRules } from "./eslint.layers.js";

const SOURCES = ["src/**/*.{js,jsx}"];
const TESTS = ["src/**/*.test.{js,jsx}"];

const NO_DEFAULT_EXPORT = {
  selector: "ExportDefaultDeclaration",
  message: "Use named exports.",
};
const NO_HARD_CODED_TEXT = {
  selector: "JSXText[value=/\\S/]",
  message: "Use a translation key instead of text in the code.",
};

// ESLint only reads the default export of its configuration file.
export default defineConfig([
  globalIgnores(["dist/", "coverage/", ".venv/", ".wrangler/"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [js.configs.recommended],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  {
    files: ["*.js", "scripts/*.js"],
    languageOptions: { globals: globals.node },
  },
  {
    // The test setup replaces browser functions that jsdom does not have.
    files: ["vitest.setup.js"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: SOURCES,
    extends: [
      eslintReact.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      // Replaced at build time (see vite.config.js).
      globals: { ...globals.browser, __APP_VERSION__: "readonly" },
    },
    rules: {
      "no-console": "error",
      "no-restricted-syntax": ["error", NO_DEFAULT_EXPORT, NO_HARD_CODED_TEXT],
    },
  },
  {
    files: SOURCES,
    ignores: TESTS,
    rules: {
      "max-lines": ["error", 150],
      "max-lines-per-function": ["error", 40],
    },
  },
  {
    // Tests may write sample text in their markup.
    files: TESTS,
    rules: { "no-restricted-syntax": ["error", NO_DEFAULT_EXPORT] },
  },
  ...layerRules,
]);
