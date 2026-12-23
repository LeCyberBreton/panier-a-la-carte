import { useState } from "react";
import { useTranslation } from "react-i18next";

import { readPhrase } from "../../../domain/shopping/phrase.js";
import { BackLink } from "../../../ui/components/BackLink.jsx";
import { ButtonLink } from "../../../ui/components/Button.jsx";
import { Dock } from "../../../ui/components/Dock.jsx";
import { useList } from "../useList.js";
import { CheckItems } from "./CheckItems.jsx";
import { DictationHelp } from "./DictationHelp.jsx";
import { LastAdded } from "./LastAdded.jsx";
import { PhraseField } from "./PhraseField.jsx";
import { Tiles } from "./Tiles.jsx";
import styles from "./Add.module.css";
import { useAdding } from "./useAdding.js";

// The phrase, and its articles while they are checked. One article alone goes
// straight to the list; a phrase that could not be kept stays in the field.
function usePhrase(entries, addAll) {
  const { i18n } = useTranslation();
  const [text, setText] = useState("");
  const [found, setFound] = useState(null);
  const add = async (contents) => {
    setFound(null);
    setText("");
    if (!(await addAll(contents))) {
      setText((typed) => typed || text);
    }
  };
  const submit = () => {
    const read = readPhrase(text, i18n.resolvedLanguage, entries);
    if (read.length > 1) {
      setFound(read);
    } else if (read.length === 1) {
      add(read);
    }
  };
  return { text, setText, found, close: () => setFound(null), add, submit };
}

// The field, then the drawings: one or the other, so that nothing distracts
// from what is being written.
function Adding({ value, adding, href }) {
  const { t } = useTranslation();
  const { items, recurring, ingredients } = value;
  const { last, touch, addAll, undo } = adding;
  const phrase = usePhrase(ingredients, addAll);
  return (
    <>
      <PhraseField
        text={phrase.text}
        onText={phrase.setText}
        entries={ingredients}
        onSubmit={phrase.submit}
      />
      <div role="status" className={styles.place}>
        {last && !phrase.text && <LastAdded added={last.added} onUndo={undo} />}
      </div>
      {!phrase.text && (
        <>
          {!last && <DictationHelp />}
          <Tiles {...{ recurring, items }} onTouch={touch} />
          {items.length > 0 && (
            <Dock>
              <ButtonLink variant="primary" href={href}>
                {t("shopping.seeList", { total: items.length })}
              </ButtonLink>
            </Dock>
          )}
        </>
      )}
      {phrase.found && (
        <CheckItems
          found={phrase.found}
          onAdd={phrase.add}
          onClose={phrase.close}
        />
      )}
    </>
  );
}

/**
 * Adds items to a list without a keyboard: say a phrase, or touch drawings
 * (SIM-03, CRS-16). Typing stays possible in the same field.
 * @param {{shopping: object, listId: string, storeId: string|null}} props The
 *   repositories, the list, and the store the items are for, if one is chosen.
 */
export function AddScreen({ shopping, listId, storeId }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = useList(shopping, listId);
  const adding = useAdding({ shopping, listId, storeId, run });
  const list = value?.list;
  const href = `#/shopping/${listId}`;
  return (
    <>
      <BackLink href={list ? href : "#/shopping"}>
        {list ? list.name : t("shopping.back")}
      </BackLink>
      <h1>{t("shopping.addScreen")}</h1>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !list && <p>{t("shopping.notFound")}</p>}
      {list?.state === "closed" && <p>{t("shopping.closedNotice")}</p>}
      {list && list.state !== "closed" && (
        <Adding {...{ value, adding, href }} />
      )}
    </>
  );
}
