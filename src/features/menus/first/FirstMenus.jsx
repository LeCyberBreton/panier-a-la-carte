import { useState } from "react";

import { BackLink } from "../../../ui/components/BackLink.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { Dock } from "../../../ui/components/Dock.jsx";
import { CalendarDays } from "../../../ui/icons/index.js";
import { useOnce } from "../../../ui/useOnce.js";
import { useMenuTexts } from "../useMenuTexts.js";
import { Allergy } from "./Allergy.jsx";
import { HowMany } from "./HowMany.jsx";
import { startMenus } from "./startMenus.js";
import { WhichMeals } from "./WhichMeals.jsx";

// Two people, for lunch and dinner: what most households change least.
const FIRST = { count: 2, meals: ["lunch", "dinner"], allergens: [] };

// Makes the week from the answers, once whatever the taps.
function useStart({ planning, monday, repositories, answers, onReady }) {
  const { t } = useMenuTexts();
  const { count, meals, allergens } = answers;
  return useOnce(async () => {
    const names = Array.from({ length: count }, (_value, index) =>
      t("menus.first.person", { number: index + 1 }),
    );
    const kept = await planning.run(() =>
      startMenus(repositories, monday, planning.context, {
        ...{ names, meals, allergens },
      }),
    );
    if (kept) {
      onReady();
    }
  });
}

/**
 * The first day (A14): how many people, which meals, and an allergy if any;
 * nothing to write. One tap then gives a week of menus. Everything can be
 * changed later, in the household and in the menus.
 * @param {{planning: object, monday: string, people: object, settings: object,
 *   weeks: object, tourEntry: object|null, onReady: () => void}} props The
 *   planning of the week, its Monday, the repositories, the entry of the
 *   tour, and what to do once the menus are there.
 */
export function FirstMenus({
  planning,
  monday,
  tourEntry,
  onReady,
  ...repositories
}) {
  const { t } = useMenuTexts();
  const [answers, setAnswers] = useState(FIRST);
  const set = (changes) => setAnswers((now) => ({ ...now, ...changes }));
  const { count, meals, allergens } = answers;
  const start = useStart({ planning, monday, repositories, answers, onReady });
  return (
    <>
      <BackLink href="#/home">{t("nav.home")}</BackLink>
      {tourEntry}
      <h1>{t("menus.first.title")}</h1>
      <HowMany count={count} onChange={(value) => set({ count: value })} />
      <WhichMeals meals={meals} onChange={(value) => set({ meals: value })} />
      <Allergy
        allergens={allergens}
        onChange={(value) => set({ allergens: value })}
      />
      <Dock>
        <Button
          variant="primary"
          wide
          icon={CalendarDays}
          disabled={planning.context === null}
          onClick={start}
        >
          {t("menus.first.start")}
        </Button>
      </Dock>
    </>
  );
}
