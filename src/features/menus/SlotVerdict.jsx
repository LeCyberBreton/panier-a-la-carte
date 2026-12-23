import { Icon } from "../../ui/Icon.jsx";
import { VerdictAdjust, VerdictCompatible } from "../../ui/icons/index.js";
import styles from "./SlotVerdict.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * The verdict of a meal in simple words, its own drawing beside it, never
 * the colour alone (SIM-19, ACC-03): "Suits everyone", or "Check for: Lou"
 * when an allergy, a diet or a trigger of a guest is in the recipe.
 * @param {{names: string[]}} props The names of the guests to check for.
 */
export function SlotVerdict({ names }) {
  const { t } = useMenuTexts();
  const clear = names.length === 0;
  return (
    <span className={clear ? styles.suits : styles.toCheck}>
      <Icon glyph={clear ? VerdictCompatible : VerdictAdjust} />
      {clear
        ? t("menus.suitsAll")
        : t("menus.checkFor", { names: names.join(", ") })}
    </span>
  );
}
