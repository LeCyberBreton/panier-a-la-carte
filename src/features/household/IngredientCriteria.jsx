import { useId } from "react";

import { DISLIKE_LEVELS } from "../../domain/household/criteria.js";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { IngredientPicker } from "../recipes/IngredientPicker.jsx";
import styles from "./Household.module.css";

// The name of an ingredient, or a word for one gone from the catalogue.
function useNameOf(entries) {
  const { t, name } = useIngredientTexts();
  return (id) => {
    const entry = entries.find((item) => item.id === id);
    return entry ? name(entry) : t("household.criteria.unknownIngredient");
  };
}

const without = (ids, id) => ids.filter((item) => item !== id);

/**
 * The ingredients a person cannot take at all, whatever the quantity
 * (FOY-12): a recipe holding one is left out, unless a substitution fits.
 * @param {{triggers: string[], entries: object[],
 *   onChange: (change: (saved: string[]) => string[]) => void}} props The
 *   triggers, and how to change them from those saved.
 */
export function TriggerCriteria({ triggers, entries, onChange }) {
  const { t } = useIngredientTexts();
  const nameOf = useNameOf(entries);
  return (
    <fieldset className={styles.group}>
      <legend>{t("household.criteria.triggers")}</legend>
      <p className={styles.note}>{t("household.criteria.triggersNote")}</p>
      <ul aria-label={t("household.criteria.triggers")}>
        {triggers.map((id) => (
          <li key={id}>
            {nameOf(id)}{" "}
            <IconAction
              kind="remove"
              label={t("household.criteria.removeNamed", {
                name: nameOf(id),
              })}
              onClick={() => onChange((saved) => without(saved, id))}
            />
          </li>
        ))}
      </ul>
      <IngredientPicker
        entries={entries}
        used={new Set(triggers)}
        label={t("household.criteria.addTrigger")}
        onAdd={({ id }) => onChange((saved) => [...without(saved, id), id])}
      />
    </fieldset>
  );
}

function Dislike({ dislike, name, onLevel, onRemove }) {
  const { t } = useIngredientTexts();
  const id = useId();
  return (
    <li>
      <label htmlFor={id}>{name}</label>
      <select
        id={id}
        className={styles.field}
        value={dislike.level}
        onChange={(event) => onLevel(event.target.value)}
      >
        {DISLIKE_LEVELS.map((level) => (
          <option key={level} value={level}>
            {t(`household.criteria.dislikeLevel.${level}`)}
          </option>
        ))}
      </select>
      <IconAction
        kind="remove"
        label={t("household.criteria.removeNamed", { name })}
        onClick={onRemove}
      />
    </li>
  );
}

const others = (dislikes, id) =>
  dislikes.filter((item) => item.ingredientId !== id);

/**
 * The foods a person does not like (FOY-15): "to avoid" ranks a recipe
 * lower, "never" leaves it out.
 * @param {{dislikes: object[], entries: object[],
 *   onChange: (change: (saved: object[]) => object[]) => void}} props The
 *   dislikes, and how to change them from those saved.
 */
export function DislikeCriteria({ dislikes, entries, onChange }) {
  const { t } = useIngredientTexts();
  const nameOf = useNameOf(entries);
  const level = (id, value) =>
    onChange((saved) =>
      saved.map((item) =>
        item.ingredientId === id ? { ...item, level: value } : item,
      ),
    );
  return (
    <fieldset className={styles.group}>
      <legend>{t("household.criteria.dislikes")}</legend>
      <p className={styles.note}>{t("household.criteria.dislikesNote")}</p>
      <ul aria-label={t("household.criteria.dislikes")}>
        {dislikes.map((dislike) => (
          <Dislike
            key={dislike.ingredientId}
            dislike={dislike}
            name={nameOf(dislike.ingredientId)}
            onLevel={(value) => level(dislike.ingredientId, value)}
            onRemove={() =>
              onChange((saved) => others(saved, dislike.ingredientId))
            }
          />
        ))}
      </ul>
      <IngredientPicker
        entries={entries}
        used={new Set(dislikes.map((item) => item.ingredientId))}
        label={t("household.criteria.addDislike")}
        onAdd={({ id }) =>
          onChange((saved) => [
            ...others(saved, id),
            { ingredientId: id, level: "avoid" },
          ])
        }
      />
    </fieldset>
  );
}
