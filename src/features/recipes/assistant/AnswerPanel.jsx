import { useState } from "react";

import { readAssistantAnswer } from "../../../domain/recipes/assistant/assistantAnswer.js";
import { TextArea } from "../RecipeFields.jsx";
import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";

/**
 * The answer of the assistant, pasted and checked (REC-23). A refused answer
 * keeps its text, with a precise reason.
 * @param {{onRead: (recipe: object) => void}} props What to do with the
 *   recipe read.
 */
export function AnswerPanel({ onRead }) {
  const { t } = useRecipeTexts();
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const read = () => {
    const result = readAssistantAnswer(text);
    setError(result.ok ? null : result);
    if (result.ok) {
      onRead(result.recipe);
    }
  };
  return (
    <section className={styles.form} aria-label={t("recipes.assistant.answer")}>
      <h2>{t("recipes.assistant.answer")}</h2>
      <TextArea
        label={t("recipes.assistant.answerText")}
        value={text}
        onChange={setText}
      />
      <p className={styles.notice}>{t("recipes.assistant.ignored")}</p>
      {error && (
        <p role="alert" className={styles.error}>
          {t(`recipes.assistant.error.${error.error}`, { field: error.field })}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          disabled={!text.trim()}
          onClick={read}
        >
          {t("recipes.assistant.readAnswer")}
        </button>
      </div>
    </section>
  );
}
