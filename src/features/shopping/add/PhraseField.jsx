import { useId, useRef } from "react";
import { useTranslation } from "react-i18next";

import { typedEnd } from "../../../domain/shopping/typedEnd.js";
import { Button } from "../../../ui/components/Button.jsx";
import { Check } from "../../../ui/icons/index.js";
import { Suggestions } from "../Suggestions.jsx";
import styles from "./Add.module.css";

// The foods offered for the end of the phrase, one of which completes it.
function Offered({ text, entries, onPick }) {
  const { i18n } = useTranslation();
  const { before, typed } = typedEnd(text, i18n.resolvedLanguage, entries);
  // A comma in a name would cut it in two.
  const pick = (name) => onPick(before + name.replaceAll(",", ""));
  return <Suggestions entries={entries} text={typed} onPick={pick} />;
}

function Confirm() {
  const { t } = useTranslation();
  return (
    <Button type="submit" variant="primary" wide icon={Check}>
      {t("shopping.confirm")}
    </Button>
  );
}

/**
 * The one field to add with: a name, or a whole phrase said to the keyboard
 * of the phone (CRS-16). Foods are offered for what is being typed (CRS-15).
 * @param {{text: string, onText: (text: string) => void,
 *   entries: object[], onSubmit: () => void}} props The phrase, the
 *   ingredients, and what to do once it is complete.
 */
export function PhraseField({ text, onText, entries, onSubmit }) {
  const { t } = useTranslation();
  const id = useId();
  const fieldRef = useRef(null);
  const submit = (event) => {
    event.preventDefault();
    // Ready for the next item: adding several in a row takes no extra tap.
    fieldRef.current.focus();
    onSubmit();
  };
  return (
    <form className={styles.form} onSubmit={submit}>
      <label htmlFor={id} className={styles.label}>
        {t("shopping.writeOrSay")}
      </label>
      <textarea
        id={id}
        ref={fieldRef}
        className={styles.field}
        rows={text ? 2 : 1}
        enterKeyHint="done"
        autoComplete="off"
        placeholder={t("shopping.writeExample")}
        value={text}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && submit(event)}
      />
      <Offered
        {...{ text, entries }}
        onPick={(completed) => {
          onText(completed);
          fieldRef.current.focus();
        }}
      />
      {text.trim() && <Confirm />}
    </form>
  );
}
