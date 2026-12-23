import { Icon } from "../../ui/Icon.jsx";
import { ALERT_ICONS } from "./AlertList.jsx";
import { usePriceTexts } from "./usePriceTexts.js";

/**
 * How a price moved: an icon and a word, never a colour alone (REF-21).
 * @param {{change: {kind: string, percent?: number}}} props
 */
export function ChangeText({ change }) {
  const { t, texts } = usePriceTexts();
  const { kind, percent } = change;
  const values =
    percent === undefined ? {} : { percent: texts.percent(percent) };
  if (kind === "up" || kind === "down") {
    return (
      <span>
        <Icon glyph={ALERT_ICONS[kind]} /> {t(`prices.alert.${kind}`, values)}
      </span>
    );
  }
  const sign = percent > 0 ? "+" : "−";
  return <span>{t(`catalogue.change.${kind}`, { ...values, sign })}</span>;
}
