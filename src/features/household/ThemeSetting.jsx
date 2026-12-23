import { useTranslation } from "react-i18next";

import { THEMES } from "../../domain/appearance/theme.js";
import { Choices } from "../../ui/components/Choices.jsx";

/**
 * Chooses the theme of the screens: light, dark, or the one of the phone
 * (THM-01). Light until the user chooses (THM-02).
 * @param {{theme: string, choose: (theme: string) => void,
 *   failed: boolean}} props The theme shown, and how to change it.
 */
export function ThemeSetting({ theme, choose, failed }) {
  const { t } = useTranslation();
  return (
    <Choices
      label={t("household.theme.label")}
      error={failed ? t("shopping.error.save") : null}
      options={THEMES.map((name) => ({
        value: name,
        label: t(`household.theme.${name}`),
      }))}
      value={theme}
      onChange={choose}
    />
  );
}
