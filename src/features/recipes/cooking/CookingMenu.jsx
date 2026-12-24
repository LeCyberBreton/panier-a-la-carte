import { useState } from "react";

import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { IconAction } from "../../../ui/components/IconAction.jsx";
import { useRecipeTexts } from "../useRecipeTexts.js";
import partsStyles from "./Parts.module.css";

function Switch({ name, on, onChange }) {
  const { t } = useRecipeTexts();
  return (
    <label className={partsStyles.choice}>
      <span>
        <strong>{t(`recipes.cooking.${name}.label`)}</strong>
        <small>{t(`recipes.cooking.${name}.note`)}</small>
      </span>
      <input
        type="checkbox"
        role="switch"
        className={partsStyles.switch}
        checked={on}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

/**
 * The choices of the cooking mode, out of the way in a menu. Only what this
 * phone can do is offered (NAV-01): without any, there is no menu.
 * @param {{awake: object, aloud: object, voice: object,
 *   text: string|null|undefined}} props The screen kept on, the steps read
 *   aloud, the voice, and the step on show: it is read when this is chosen.
 */
export function CookingMenu({ awake, aloud, voice, text }) {
  const { t } = useRecipeTexts();
  const [open, setOpen] = useState(false);
  if (!awake.supported && !voice.supported) {
    return null;
  }
  const readAloud = (on) => {
    aloud.setOn(on);
    if (on && text) {
      voice.speak(text);
    } else {
      voice.stop();
    }
  };
  return (
    <>
      <IconAction
        kind="more"
        label={t("recipes.cooking.menu")}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      />
      {open && (
        <BottomSheet
          title={t("recipes.cooking.menu")}
          closable
          onClose={() => setOpen(false)}
        >
          {awake.supported && (
            <Switch name="awake" on={awake.on} onChange={awake.setOn} />
          )}
          {voice.supported && (
            <Switch name="aloud" on={aloud.on} onChange={readAloud} />
          )}
        </BottomSheet>
      )}
    </>
  );
}
