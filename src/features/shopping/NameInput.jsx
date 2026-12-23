import { useState } from "react";

import { Suggestions } from "./Suggestions.jsx";

/**
 * The field of an article's name, with the foods offered while it is typed
 * (CRS-15). Nothing is offered before a letter is typed, so that changing an
 * item stays quiet.
 * @param {{entries?: object[], value: string,
 *   onText: (text: string) => void, onPick: (name: string) => void,
 *   above?: boolean, ref?: import("react").Ref<HTMLInputElement>}} props The
 *   ingredients, the name, what to do when it is typed or chosen, where the
 *   foods go, and anything else of the input.
 */
export function NameInput(props) {
  const { entries, value, onText, onPick, above = false, ...input } = props;
  const [typing, setTyping] = useState(false);
  const offered = typing && value && (
    <Suggestions
      entries={entries}
      text={value}
      onPick={(name) => {
        setTyping(false);
        onPick(name);
      }}
    />
  );
  return (
    <>
      {above && offered}
      <input
        {...input}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          setTyping(true);
          onText(event.target.value);
        }}
      />
      {!above && offered}
    </>
  );
}
