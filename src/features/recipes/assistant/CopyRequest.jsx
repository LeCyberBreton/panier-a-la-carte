import { useId, useState } from "react";

import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";

/**
 * The request, shown in full before it is copied (REC-21), and the button to
 * copy it. When the browser refuses, the text is there to be selected.
 * @param {{text: string}} props The request.
 */
export function CopyRequest({ text }) {
  const { t } = useRecipeTexts();
  const id = useId();
  const [result, setResult] = useState(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("copyFailed");
    }
  };
  return (
    <>
      <label htmlFor={id}>{t("recipes.assistant.preview")}</label>
      <textarea
        id={id}
        readOnly
        className={styles.field}
        rows={10}
        value={text}
        onFocus={(event) => event.target.select()}
      />
      <button type="button" className={styles.button} onClick={copy}>
        {t("recipes.assistant.copy")}
      </button>
      <p role="status">{result && t(`recipes.assistant.${result}`)}</p>
    </>
  );
}
