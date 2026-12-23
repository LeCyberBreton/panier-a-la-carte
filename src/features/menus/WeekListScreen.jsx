import { useState } from "react";

import styles from "./Menus.module.css";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWeekList } from "./useWeekList.js";
import { makeList } from "./weekListActions.js";
import { Pantry, ToBuy } from "./WeekListItems.jsx";
import { WeekListUpdate } from "./WeekListUpdate.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { useOnce } from "../../ui/useOnce.js";

// The items always in stock ticked to buy again.
function useRestock() {
  const [restock, setRestock] = useState(() => new Set());
  const toggle = (id) =>
    setRestock((old) => {
      const next = new Set(old);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  return [restock, toggle];
}

function Making({ props, planning, shopping }) {
  const { t, short } = useMenuTexts();
  const [restock, toggle] = useRestock();
  const { pantry } = shopping.value;
  const kept = new Set(pantry);
  const toBuy = shopping.items.filter((i) => !kept.has(i.ingredientId));
  const inStock = shopping.items.filter((i) => kept.has(i.ingredientId));
  const setInPantry = (id, on) =>
    shopping.run(() => props.settings.setInPantry(id, on));
  const { week } = planning.value;
  const name = t("menus.listName", { date: short(week.startDate) });
  const chosen = [
    ...toBuy,
    ...inStock.filter((i) => restock.has(i.ingredientId)),
  ];
  const make = useOnce(() =>
    shopping.run(() => makeList(props, week, name, chosen)),
  );
  if (shopping.items.length === 0) {
    return <p>{t("menus.listEmpty")}</p>;
  }
  return (
    <>
      <button type="button" className={styles.button} onClick={make}>
        {t("menus.createList")}
      </button>
      <ToBuy items={toBuy} onPantry={(id) => setInPantry(id, true)} />
      <Pantry
        items={inStock}
        restock={restock}
        onRestock={toggle}
        onOut={(id) => setInPantry(id, false)}
      />
    </>
  );
}

/**
 * The shopping list of a week (MEN-30): what its meals need, added up for
 * their guests, without the foods always in stock unless ticked; then the
 * list, made in one gesture.
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, lists: object, items: object, monday: string}}
 *   props The repositories and the Monday of the week.
 */
export function WeekListScreen(props) {
  const { t, short } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const shopping = useWeekList({ planning, ...props });
  const error = planning.error ?? shopping.error;
  const ready = shopping.items && shopping.value;
  return (
    <>
      <BackLink href={`#/menus/${props.monday}`}>
        {t("menus.backToWeek")}
      </BackLink>
      <h1>{t("menus.listTitle", { date: short(props.monday) })}</h1>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {planning.value && !planning.value.week && <p>{t("menus.noWeek")}</p>}
      {ready && shopping.value.list && (
        <WeekListUpdate shopping={shopping} items={props.items} />
      )}
      {ready && !shopping.value.list && (
        <Making props={props} planning={planning} shopping={shopping} />
      )}
    </>
  );
}
