import { useTranslation } from "react-i18next";

import { entryName } from "../../domain/ingredients/resolve.js";
import { isCourse } from "../../domain/menus/courses.js";
import styles from "./Menus.module.css";

/**
 * The names of the complements of a slot, in the language of the interface.
 * @param {Map<string, object>|undefined} byId The ingredients, by identifier.
 * @returns {(extra: object) => string} The name of a complement.
 */
export function useExtraName(byId) {
  const { t, i18n } = useTranslation();
  return (extra) => {
    const entry = byId?.get(extra.ingredientId);
    return entry
      ? entryName(entry, i18n.resolvedLanguage)
      : t("menus.recipeGone");
  };
}

/**
 * The complements of the balance proposed to a slot, each to untick (M2). The
 * cheese and the dessert are chosen apart (SlotCourses).
 * @param {{slot: object, byId: Map<string, object>,
 *   set: (changes: object) => void}} props The slot, the ingredients and
 *   how to change the slot.
 */
export function SlotExtras({ slot, byId, set }) {
  const { t } = useTranslation();
  const name = useExtraName(byId);
  const extras = (slot.extras ?? []).filter((extra) => !isCourse(extra));
  if (extras.length === 0 || slot.state === "noMeal" || slot.freeText) {
    return null;
  }
  const toggle = ({ kind, off }) =>
    set((saved) => ({
      extras: saved.extras.map((extra) =>
        extra.kind === kind ? { ...extra, off: !off } : extra,
      ),
    }));
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.extrasLegend")}</legend>
      <p>{t("menus.extrasHelp")}</p>
      {extras.map((extra) => (
        <label key={extra.kind} className={styles.tick}>
          <input
            type="checkbox"
            checked={!extra.off}
            onChange={() => toggle(extra)}
          />
          {t("menus.extra", {
            name: name(extra),
            quantity: extra.quantity,
            unit: t(`units.${byId?.get(extra.ingredientId)?.unit ?? "g"}`, {
              count: extra.quantity,
            }),
          })}
        </label>
      ))}
    </fieldset>
  );
}
