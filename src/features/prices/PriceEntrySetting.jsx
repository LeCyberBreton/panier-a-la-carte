import { useTranslation } from "react-i18next";

/**
 * Whether a "Price" button is offered after a tick (ALG-03). Turned off, the
 * box ticks and nothing else shows; the price can still be added on the item
 * taken (ALG-04).
 * @param {{on: boolean, onChange: (on: boolean) => void,
 *   failed?: boolean}} props The choice shown, and how to change it.
 */
export function PriceEntrySetting({ on, onChange, failed = false }) {
  const { t } = useTranslation();
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={on}
          onChange={(event) => onChange(event.target.checked)}
        />{" "}
        {t("prices.entry.label")}
      </label>
      <p>{t("prices.entry.note")}</p>
      {failed && <p role="alert">{t("shopping.error.save")}</p>}
    </>
  );
}
