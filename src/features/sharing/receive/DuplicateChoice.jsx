import { useId } from "react";
import { useTranslation } from "react-i18next";

import {
  INPUT_UNIT_NAMES,
  toShownQuantity,
} from "../../../domain/shopping/quantity.js";
import { usePriceTexts } from "../../prices/usePriceTexts.js";
import styles from "./Receive.module.css";

const COMPATIBLE = ["add", "max", "set"];
const SEPARATE = ["keep", "set"];

// What the typed quantity starts from: the line held.
function startOf(host, texts) {
  if (host.quantity === null) {
    return { text: "", unit: "piece" };
  }
  const { value, unit } = toShownQuantity(host.quantity, host.unit);
  return { text: texts.decimal(value), unit };
}

function Typed({ choice, onChange }) {
  const { t } = useTranslation();
  const quantityId = useId();
  const unitId = useId();
  return (
    <p className={styles.typed}>
      <label htmlFor={quantityId}>{t("receive.typed.quantity")}</label>
      <input
        id={quantityId}
        inputMode="decimal"
        className={styles.field}
        value={choice.text}
        onChange={(event) => onChange({ ...choice, text: event.target.value })}
      />
      <label htmlFor={unitId}>{t("receive.typed.unit")}</label>
      <select
        id={unitId}
        className={styles.field}
        value={choice.unit}
        onChange={(event) => onChange({ ...choice, unit: event.target.value })}
      >
        {INPUT_UNIT_NAMES.map((unit) => (
          <option key={unit} value={unit}>
            {t(`unitNames.${unit}`)}
          </option>
        ))}
      </select>
    </p>
  );
}

/**
 * What to do with a received line that is already held: add, merge, type a
 * quantity, or keep both lines (FUS-10).
 * @param {{line: object, choice: object, onChange: (choice: object) => void}}
 *   props The line, what is chosen, and how to change it.
 */
export function DuplicateChoice({ line, choice, onChange }) {
  const { t, texts } = usePriceTexts();
  const groupId = useId();
  const modes = line.compatible ? COMPATIBLE : SEPARATE;
  const pick = (mode) =>
    onChange(
      mode === "set" ? { mode, ...startOf(line.local, texts) } : { mode },
    );
  return (
    <fieldset className={styles.choice}>
      <legend>
        {t("receive.choice.legend", { label: line.incoming.label })}
      </legend>
      {modes.map((mode) => (
        <label key={mode} className={styles.mode}>
          <input
            type="radio"
            name={groupId}
            checked={choice.mode === mode}
            onChange={() => pick(mode)}
          />
          {t(`receive.choice.${mode}`)}
        </label>
      ))}
      {choice.mode === "set" && <Typed choice={choice} onChange={onChange} />}
    </fieldset>
  );
}
