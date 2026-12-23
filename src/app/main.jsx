import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";

import "../ui/theme/tokens.css";
import "../ui/theme/colours.css";
import "../ui/theme/base.css";
import { createI18n } from "../i18n/createI18n.js";
import { detectLanguage, isSupportedLanguage } from "../i18n/languages.js";
import { themeOf } from "../domain/appearance/theme.js";
import { App } from "./App.jsx";
import { applyTheme } from "./applyTheme.js";
import { createInstallStore } from "./installStore.js";
import { startStorage } from "./startStorage.js";

// Listens at once: the browser may offer to install before the screen is drawn.
const install = createInstallStore(window);

async function start() {
  const storage = await startStorage({
    mode: import.meta.env.MODE,
    storage: navigator.storage,
  });
  // The saved choice wins over the language of the phone.
  const language = isSupportedLanguage(storage.savedLanguage)
    ? storage.savedLanguage
    : detectLanguage(navigator.languages);
  // The theme is drawn before the screen, so that nothing flashes (THM-02).
  applyTheme(themeOf(storage.savedTheme));

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <I18nextProvider i18n={createI18n(language)}>
        <App storage={storage} install={install} />
      </I18nextProvider>
    </StrictMode>,
  );
}

start();
