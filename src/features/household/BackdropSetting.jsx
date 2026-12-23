import { useTranslation } from "react-i18next";

import { BACKDROP_LEVELS } from "../../domain/appearance/backdrop.js";
import { Choices } from "../../ui/components/Choices.jsx";

/**
 * Chooses how strong the illustrated background of the pages is: normal,
 * subtle or none (FND-05). The store mode stays plain whatever the choice.
 * @param {{level: string, choose: (level: string) => void,
 *   failed: boolean}} props The level shown, and how to change it.
 */
export function BackdropSetting({ level, choose, failed }) {
  const { t } = useTranslation();
  return (
    <Choices
      label={t("household.backdrop.label")}
      hint={t("household.backdrop.note")}
      error={failed ? t("shopping.error.save") : null}
      options={BACKDROP_LEVELS.map((name) => ({
        value: name,
        label: t(`household.backdrop.${name}`),
      }))}
      value={level}
      onChange={choose}
    />
  );
}
