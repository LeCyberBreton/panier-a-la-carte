import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../ui/components/Button.jsx";
import { Field } from "../../ui/components/Field.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import styles from "./Shopping.module.css";

// Said when the form is sent without a name.
function MissingName({ message }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={styles.alert}>
      <Notice tone="danger">{message ?? t("shopping.error.name")}</Notice>
    </div>
  );
}

// The name typed, and what happens when it is sent.
function useName(initial, onSubmit) {
  const [name, setName] = useState(initial);
  const [missing, setMissing] = useState(false);
  // The name sent is gone from the field: a second tap has nothing to send.
  const [sent, setSent] = useState(false);

  const change = (event) => {
    setName(event.target.value);
    setSent(false);
  };
  const submit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    setMissing(!trimmed && !sent);
    if (trimmed && !sent) {
      setName(initial);
      setSent(true);
      onSubmit(trimmed);
    }
  };
  return { name, missing, change, submit };
}

/**
 * Asks for the name of a list or a store, to create it or to rename it.
 * @param {{label: string, action: string, missingMessage?: string,
 *   initial?: string,
 *   onSubmit: (name: string) => void, children?: import("react").ReactNode}}
 *   props The texts, the current name, and other buttons of the form.
 */
export function NameForm({
  label,
  action,
  missingMessage,
  initial = "",
  onSubmit,
  children,
}) {
  const { name, missing, change, submit } = useName(initial, onSubmit);

  return (
    <form className={styles.form} onSubmit={submit}>
      <Field label={label} className={styles.nameField}>
        {(ids) => <input {...ids} value={name} onChange={change} />}
      </Field>
      <Button type="submit" variant="primary">
        {action}
      </Button>
      {children}
      {missing && <MissingName message={missingMessage} />}
    </form>
  );
}
