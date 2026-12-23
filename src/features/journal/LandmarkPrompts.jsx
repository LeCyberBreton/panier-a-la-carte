import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  landmarksOf,
  pendingLandmarks,
} from "../../domain/journal/landmarks.js";
import { Button } from "../../ui/components/Button.jsx";
import { ClassifySheet } from "./ClassifySheet.jsx";
import { useFoodName } from "./useFoodName.js";
import styles from "./Linked.module.css";

/** The most landmarks put to the user at once, so as not to weigh on them. */
const MOST = 3;

// The three answers to a landmark: see the meals, classify, ignore.
function PromptButtons({ onClassify, onIgnore }) {
  const { t } = useTranslation();
  return (
    <div className={styles.actions}>
      <Button
        variant="quiet"
        onClick={() => (window.location.hash = "#/journal/landmarks")}
      >
        {t("journal.landmarks.seeMeals")}
      </Button>
      <Button variant="quiet" onClick={onClassify}>
        {t("journal.landmarks.classify")}
      </Button>
      <Button variant="quiet" onClick={onIgnore}>
        {t("journal.landmarks.ignore")}
      </Button>
    </div>
  );
}

// One food at the threshold: said in a line, with three ways to answer.
function Prompt({ item, person, food, peopleStore, run }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { ingredientId, count, without } = item;
  return (
    <li className={styles.prompt}>
      <p>
        {t("journal.landmarks.prompt", { person: person.name, food, count })}{" "}
        {without > 0 &&
          t("journal.landmarks.promptWithout", { count: without })}{" "}
        {t("journal.landmarks.notDiagnosis")}
      </p>
      <PromptButtons
        onClassify={() => setOpen(true)}
        onIgnore={() =>
          run(() => peopleStore.ignore(person.id, ingredientId, count))
        }
      />
      {open && (
        <ClassifySheet
          food={food}
          person={person.name}
          current={null}
          onChoose={(status) => {
            setOpen(false);
            run(() => peopleStore.classify(person.id, ingredientId, status));
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </li>
  );
}

/**
 * A quiet line for each food that reached three meals before a symptom, with
 * "See the meals", "Classify" and "Ignore" (JRN-34, J11). No alert, and
 * nothing when the landmarks are off (JRN-37).
 * @param {{data: object, peopleStore: object, run: Function}} props
 */
export function LandmarkPrompts({ data, peopleStore, run }) {
  const food = useFoodName(data.ingredients);
  if (!data.landmarks) {
    return null;
  }
  const items = data.people
    .flatMap((person) =>
      pendingLandmarks(
        landmarksOf(data.entries, person.id, data.pantry),
        person,
      ).map((item) => ({ item, person })),
    )
    .slice(0, MOST);
  return (
    items.length > 0 && (
      <ul className={styles.prompts}>
        {items.map(({ item, person }) => (
          <Prompt
            key={`${person.id}-${item.ingredientId}`}
            {...{ item, person, peopleStore, run }}
            food={food(item.ingredientId)}
          />
        ))}
      </ul>
    )
  );
}
