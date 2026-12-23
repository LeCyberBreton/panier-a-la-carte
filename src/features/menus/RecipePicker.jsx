import { useState } from "react";

import { normalizeText } from "../../domain/ingredients/normalize.js";
import { manualCheck } from "../../domain/menus/manualCheck.js";
import { CheckList } from "./CheckList.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

// A recipe that does not suit every guest: choose it anyway, or not.
function Confirm({ found, context, onChoose, onCancel }) {
  const { t } = useMenuTexts();
  return (
    <div role="alertdialog" aria-label={t("menus.confirmTitle")}>
      <p>{t("menus.confirmTitle")}</p>
      <CheckList reasons={found.check.confirm} context={context} />
      <button type="button" className={styles.button} onClick={onChoose}>
        {t("menus.confirmChoose")}
      </button>
      <button type="button" className={styles.button} onClick={onCancel}>
        {t("menus.cancel")}
      </button>
    </div>
  );
}

function Choice({ found, context, onPick }) {
  const { t } = useMenuTexts();
  const { recipe, check } = found;
  const refused = check.refused.length > 0;
  let status = t("menus.fits");
  if (check.confirm.length > 0) status = t("menus.toConfirm");
  if (refused) status = t("menus.refusedShort");
  return (
    <li>
      <button
        type="button"
        className={styles.button}
        disabled={refused}
        onClick={() => onPick(found)}
      >
        {t("menus.choose", { title: recipe.title })}
      </button>{" "}
      {status}
      <CheckList reasons={check.refused} context={context} />
      {refused && <p>{t("menus.refusedNote")}</p>}
    </li>
  );
}

// The recipes of the meal whose title holds the text, with their check.
function choicesFor(week, index, context, text) {
  const slot = week.slots[index];
  const wanted = normalizeText(text);
  return context.recipes
    .filter((r) => r.meals.includes(slot.meal) && r.id !== slot.recipeId)
    .filter((r) => normalizeText(r.title).includes(wanted))
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((recipe) => ({
      recipe,
      check: manualCheck(recipe, week, index, context),
    }));
}

function Search({ text, setText }) {
  const { t } = useMenuTexts();
  return (
    <label>
      {t("menus.pickerSearch")}
      <input
        className={styles.field}
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </label>
  );
}

function Picker({ week, index, context, set, done, pick: brought }) {
  const { t } = useMenuTexts();
  const [text, setText] = useState(
    () => context.recipes.find((r) => r.id === brought)?.title ?? "",
  );
  const [pending, setPending] = useState(null);
  const choose = (found) => {
    set({ recipeId: found.recipe.id, state: "locked" });
    done();
  };
  const pick = (found) =>
    found.check.confirm.length > 0 ? setPending(found) : choose(found);
  return (
    <section aria-label={t("menus.chooseByHand")}>
      <p>{t("menus.pickedLocked")}</p>
      <Search text={text} setText={setText} />
      {pending && (
        <Confirm
          found={pending}
          context={context}
          onChoose={() => choose(pending)}
          onCancel={() => setPending(null)}
        />
      )}
      <ul aria-label={t("menus.pickerList")}>
        {choicesFor(week, index, context, text).map((found) => (
          <Choice
            key={found.recipe.id}
            found={found}
            context={context}
            onPick={pick}
          />
        ))}
      </ul>
    </section>
  );
}

/**
 * Any recipe of the meal, chosen by hand (2.2, "Choix manuel"): an allergy
 * of a guest refuses it, an intolerance asks to confirm, naming the guest.
 * A recipe chosen by hand is locked. A recipe brought from its sheet opens
 * the choice at once, with that recipe found.
 * @param {{week: object, index: number, context: object,
 *   set: (changes: object) => void, pick?: string|null}} props The week,
 *   the slot, what the generation reads, how to change the slot, and the
 *   recipe brought.
 */
export function RecipePicker(props) {
  const { t } = useMenuTexts();
  const [open, setOpen] = useState(Boolean(props.pick));
  return open ? (
    <Picker {...props} done={() => setOpen(false)} />
  ) : (
    <button
      type="button"
      className={styles.button}
      onClick={() => setOpen(true)}
    >
      {t("menus.chooseByHand")}
    </button>
  );
}
