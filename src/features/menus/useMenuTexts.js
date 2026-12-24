import { useTranslation } from "react-i18next";

/**
 * The texts of the menu screens: dates in the language of the interface,
 * meals and time limits.
 * @returns {object} The translation function and the writers.
 */
export function useMenuTexts() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const dateFormat = (options) =>
    new Intl.DateTimeFormat(language, { timeZone: "UTC", ...options });
  const at = (iso) => new Date(`${iso}T12:00:00Z`);
  const minutes = (value) =>
    value === null ? t("menus.noLimit") : t("menus.minutes", { count: value });
  return {
    t,
    day: (iso) =>
      dateFormat({ weekday: "long", day: "numeric", month: "long" }).format(
        at(iso),
      ),
    /** "Monday" and "7", for the title of a day and that of a meal. */
    weekday: (iso) => {
      const name = dateFormat({ weekday: "long" }).format(at(iso));
      return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
    },
    number: (iso) => at(iso).getUTCDate(),
    short: (iso) =>
      dateFormat({ day: "numeric", month: "long" }).format(at(iso)),
    // "7–13 December": the days of a week, short enough for one line.
    range: (start, end) =>
      dateFormat({ day: "numeric", month: "long" }).formatRange(
        at(start),
        at(end),
      ),
    /** "lunch and dinner": names in a sentence. */
    list: (names) =>
      new Intl.ListFormat(language, { type: "conjunction" }).format(names),
    meal: (code) => t(`recipes.meal.${code}`),
    /** "Midi", "Soir": the meal in one short word. */
    mealShort: (code) => t(`menus.mealShort.${code}`),
    minutes,
    limits: ({ prep, cook }) =>
      t("menus.limits", { prep: minutes(prep), cook: minutes(cook) }),
  };
}
