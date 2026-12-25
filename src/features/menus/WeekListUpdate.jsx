import { useState } from "react";

import { hasChanges } from "../../domain/menus/listUpdate.js";
import { useOnce } from "../../ui/useOnce.js";
import { Quantity } from "../shopping/Quantity.jsx";
import { asAsked, countHides } from "../shopping/shopUnits.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { applyUpdate } from "./weekListActions.js";

function Part({ title, entries, children }) {
  if (entries.length === 0) {
    return null;
  }
  return (
    <section aria-label={title}>
      <h2>{title}</h2>
      <ul>{entries.map(children)}</ul>
    </section>
  );
}

// A change to what was changed by hand: applied only if ticked (CRS-13).
function ByHand({ entry, confirmed, toggle }) {
  const { t } = useMenuTexts();
  if (!entry.manual) {
    return null;
  }
  return (
    <label className={styles.tick}>
      <input
        type="checkbox"
        checked={confirmed.has(entry.item.id)}
        onChange={() => toggle(entry.item.id)}
      />
      {t("menus.byHandReplace", { name: entry.item.label })}
    </label>
  );
}

// What a quantity of the list becomes: in weights when the number of pieces
// stays the same.
function Change({ item, quantity }) {
  const { t } = useMenuTexts();
  const after = asAsked(item, quantity);
  const weighed = countHides(item, after);
  return (
    <>
      <Quantity item={item} weighed={weighed} /> {t("menus.listTo")}{" "}
      <Quantity item={after} weighed={weighed} />
    </>
  );
}

function Changes({ plan, confirmed, toggle }) {
  const { t } = useMenuTexts();
  const key = (e) => (e.item ?? e).id ?? `${e.ingredientId}|${e.unit}`;
  return (
    <>
      <Part
        title={t("menus.listAdd")}
        entries={[...plan.add, ...plan.complement]}
      >
        {(e) => (
          <li key={key(e)}>
            {e.label} <Quantity item={asAsked(e)} />{" "}
            {plan.complement.includes(e) && t("menus.listComplement")}
          </li>
        )}
      </Part>
      <Part title={t("menus.listRemove")} entries={plan.remove}>
        {(e) => (
          <li key={key(e)}>
            {e.item.label} <Quantity item={e.item} />
            <ByHand entry={e} confirmed={confirmed} toggle={toggle} />
          </li>
        )}
      </Part>
      <Part title={t("menus.listChange")} entries={plan.change}>
        {(e) => (
          <li key={key(e)}>
            {e.item.label} <Change item={e.item} quantity={e.quantity} />
            <ByHand entry={e} confirmed={confirmed} toggle={toggle} />
          </li>
        )}
      </Part>
      {plan.meals.length > 0 && (
        <p>{t("menus.listMeals", { count: plan.meals.length })}</p>
      )}
    </>
  );
}

/**
 * The list already made from the week, and its update after the menus
 * changed (MEN-31): the differences are shown before they are applied
 * (CRS-12).
 * @param {{shopping: object, repositories: object}} props What useWeekList
 *   gives, and the repositories.
 */
export function WeekListUpdate({ shopping, repositories }) {
  const { t } = useMenuTexts();
  const [confirmed, setConfirmed] = useState(() => new Set());
  const { list } = shopping.value;
  const { plan } = shopping;
  const toggle = (id) =>
    setConfirmed(
      (old) =>
        new Set(old.has(id) ? [...old].filter((x) => x !== id) : [...old, id]),
    );
  const update = useOnce(() =>
    shopping.run(async () => {
      await applyUpdate(repositories, list.id, shopping, confirmed);
      window.location.hash = `#/shopping/${list.id}`;
    }),
  );
  const changed = plan && hasChanges(plan);
  return (
    <>
      <p>{t(changed ? "menus.listChanged" : "menus.listUpToDate")}</p>
      {changed && <Changes plan={plan} confirmed={confirmed} toggle={toggle} />}
      {changed && (
        <button type="button" className={styles.button} onClick={update}>
          {t("menus.updateList")}
        </button>
      )}
      <a className={styles.button} href={`#/shopping/${list.id}`}>
        {t("menus.openList")}
      </a>
    </>
  );
}
