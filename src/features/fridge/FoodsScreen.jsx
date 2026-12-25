import { useState } from "react";
import { useTranslation } from "react-i18next";

import { FIRST_FOODS, searchFoods } from "../../domain/fridge/foods.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { ChevronDown, Undo2 } from "../../ui/icons/index.js";
import { FoodTiles } from "./FoodTiles.jsx";
import styles from "./Fridge.module.css";

// The other foods, with a search among all of them.
function Search({ text, onText }) {
  const { t } = useTranslation();
  return (
    <label className={styles.search}>
      {t("fridge.search")}
      <input
        type="search"
        value={text}
        placeholder={t("fridge.searchExample")}
        onChange={(event) => onText(event.target.value)}
      />
    </label>
  );
}

// The way to all the foods.
function Others({ onOpen }) {
  const { t } = useTranslation();
  return (
    <Button wide icon={ChevronDown} onClick={onOpen} data-tour="fridge-others">
      {t("fridge.others")}
    </Button>
  );
}

// The most common foods and those ticked, or all of them that match.
function shownFoods({ foods, ticked, all, text }) {
  return all
    ? searchFoods(foods, text)
    : foods.filter(
        ({ key }, place) => place < FIRST_FOODS || ticked.includes(key),
      );
}

/**
 * What is left at home, ticked by touching drawings (DIS-01).
 * @param {{foods: object[], ticked: string[], saved: string[],
 *   onTick: (keys: string[]) => void, onNext: () => void,
 *   tourEntry?: import("react").ReactNode}} props The foods, the keys of those
 *   ticked and of those of last time, what a change and the way to the dishes
 *   do, and the entry of the guided tour.
 */
export function FoodsScreen({
  foods,
  ticked,
  saved,
  onTick,
  onNext,
  tourEntry,
}) {
  const { t } = useTranslation();
  const [all, setAll] = useState(false);
  const [text, setText] = useState("");
  const shown = shownFoods({ foods, ticked, all, text });
  const last = saved.filter((key) => foods.some((food) => food.key === key));
  return (
    <>
      {tourEntry}
      <BackLink href="#/home">{t("nav.home")}</BackLink>
      <h1>{t("fridge.title")}</h1>
      <Lead>{t("fridge.lead")}</Lead>
      {ticked.length === 0 && last.length > 0 && (
        <Button wide icon={Undo2} onClick={() => onTick(last)}>
          {t("fridge.likeLast")}
        </Button>
      )}
      {all && <Search text={text} onText={setText} />}
      <FoodTiles foods={shown} ticked={ticked} onTick={onTick} />
      {shown.length === 0 && <p role="status">{t("fridge.noFood")}</p>}
      {!all && foods.length > FIRST_FOODS && (
        <Others onOpen={() => setAll(true)} />
      )}
      {ticked.length > 0 && (
        <Dock>
          <ButtonLink variant="primary" href="#/fridge/ideas" onClick={onNext}>
            {t("fridge.seeDishes", { count: ticked.length })}
          </ButtonLink>
        </Dock>
      )}
    </>
  );
}
