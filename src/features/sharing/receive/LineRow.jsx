import { useId } from "react";

import { isInert } from "../../../domain/sharing/lines.js";
import { choiceOf } from "../../../domain/sharing/planListMerge.js";
import { usePriceTexts } from "../../prices/usePriceTexts.js";
import { amounts } from "./amounts.js";
import { DuplicateChoice } from "./DuplicateChoice.jsx";
import styles from "./Receive.module.css";
import { Icon } from "../../../ui/Icon.jsx";
import {
  Equal,
  EqualApproximately,
  Plus,
  RefreshCw,
  TriangleAlert,
  X,
} from "../../../ui/icons/index.js";

// An icon and a word for each effect, never a colour alone (ACC-03).
const SIGNS = {
  new: Plus,
  same: Equal,
  changed: RefreshCw,
  kept: TriangleAlert,
  deleted: X,
  duplicate: EqualApproximately,
  updated: RefreshCw,
  merged: Equal,
};

/**
 * One received line: its box, its name, what it would do, and the quantity
 * before and after (FUS-01, FUS-03, FUS-04). A duplicate also asks what to do
 * with it (FUS-10).
 * @param {{line: object, checked: boolean, choices: object,
 *   onToggle: (id: string) => void,
 *   onChoice: (id: string, choice: object) => void}} props
 */
export function LineRow({ line, checked, choices, onToggle, onChoice }) {
  const { t, texts } = usePriceTexts();
  const id = useId();
  const quantity = amounts(line, choices, texts);
  return (
    <li className={styles.line}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={isInert(line)}
        onChange={() => onToggle(line.id)}
      />
      <div>
        <label htmlFor={id}>
          {line.incoming.label}
          <span className={styles.detail}>
            <Icon glyph={SIGNS[line.effect]} />{" "}
            {t(`receive.effect.${line.effect}`)}
            {quantity && (
              <>
                {" · "}
                {quantity}
              </>
            )}
          </span>
        </label>
        {checked && line.effect === "duplicate" && (
          <DuplicateChoice
            line={line}
            choice={choiceOf(line, choices)}
            onChange={(choice) => onChoice(line.id, choice)}
          />
        )}
      </div>
    </li>
  );
}
