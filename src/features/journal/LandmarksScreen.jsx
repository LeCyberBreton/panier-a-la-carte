import { useState } from "react";
import { useTranslation } from "react-i18next";

import { classOf, landmarksOf } from "../../domain/journal/landmarks.js";
import { Button } from "../../ui/components/Button.jsx";
import { Tag } from "../../ui/components/Tag.jsx";
import { useMenuTexts } from "../menus/useMenuTexts.js";
import { ClassifySheet } from "./ClassifySheet.jsx";
import { useFoodName } from "./useFoodName.js";
import styles from "./Linked.module.css";

// The meals before a symptom, with the date and the highest score noted.
function Meals({ meals }) {
  const { t, day, meal: mealName } = useMenuTexts();
  return (
    <details>
      <summary>{t("journal.landmarks.meals")}</summary>
      <ul>
        {meals.map((meal) => (
          <li key={`${meal.date}-${meal.meal}`}>
            {t("journal.landmarks.mealLine", {
              meal: mealName(meal.meal),
              day: day(meal.date),
              name: meal.name,
              peak: meal.peak,
            })}
          </li>
        ))}
      </ul>
    </details>
  );
}

// One food: its counts, the meals, and how the user classed it.
function Landmark({ landmark, person, food, onClassify }) {
  const { t } = useTranslation();
  const current = classOf(person, landmark.ingredientId);
  const [open, setOpen] = useState(false);
  return (
    <li className={styles.landmark}>
      <strong>{food}</strong>
      {current && <Tag>{t(`journal.landmarks.class.${current}`)}</Tag>}
      <p className={styles.detail}>
        {t("journal.landmarks.before", {
          count: landmark.count,
          mean: landmark.mean,
        })}
        {" · "}
        {t("journal.landmarks.without", { count: landmark.without })}
      </p>
      <Meals meals={landmark.meals} />
      <Button
        variant="quiet"
        aria-label={t("journal.landmarks.classNamed", { food })}
        onClick={() => setOpen(true)}
      >
        {t(current ? "journal.landmarks.change" : "journal.landmarks.classify")}
      </Button>
      {open && (
        <ClassifySheet
          food={food}
          person={person.name}
          current={current}
          onChoose={(status) => {
            setOpen(false);
            onClassify(landmark.ingredientId, status);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </li>
  );
}

// The landmarks of each person who has some.
function Groups({ shown, food, onClassify }) {
  return shown.map(({ person, landmarks }) => (
    <section key={person.id} aria-label={person.name}>
      <h2>{person.name}</h2>
      <ul className={styles.landmarks}>
        {landmarks.map((landmark) => (
          <Landmark
            key={landmark.ingredientId}
            landmark={landmark}
            person={person}
            food={food(landmark.ingredientId)}
            onClassify={(id, status) => onClassify(person, id, status)}
          />
        ))}
      </ul>
    </section>
  ));
}

/**
 * The landmarks (JRN-32, JRN-33): by person, each food with the meals before
 * a symptom noted, the meals before none, and the rule applied, written at the
 * top. They count and show; the user alone classes a food (JRN-21).
 * @param {{data: object, peopleStore: object, run: Function}} props
 */
export function LandmarksScreen({ data, peopleStore, run }) {
  const { t } = useTranslation();
  const food = useFoodName(data.ingredients);
  const shown = data.people
    .map((person) => ({
      person,
      landmarks: landmarksOf(data.entries, person.id, data.pantry),
    }))
    .filter(({ landmarks }) => landmarks.length > 0);
  return (
    <>
      <h1>{t("journal.landmarks.title")}</h1>
      <p>{t("journal.landmarks.rule")}</p>
      <p>
        <strong>{t("journal.landmarks.notDiagnosis")}</strong>
      </p>
      {!data.landmarks && <p>{t("journal.landmarks.off")}</p>}
      {data.landmarks && shown.length === 0 && (
        <p>{t("journal.landmarks.empty")}</p>
      )}
      {data.landmarks && (
        <Groups
          shown={shown}
          food={food}
          onClassify={(person, id, status) =>
            run(() => peopleStore.classify(person.id, id, status))
          }
        />
      )}
    </>
  );
}
