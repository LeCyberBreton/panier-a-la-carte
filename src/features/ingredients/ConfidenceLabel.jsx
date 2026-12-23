import { useTranslation } from "react-i18next";

import { Tag } from "../../ui/components/Tag.jsx";
import {
  BadgeCheck,
  CircleHelp,
  EqualApproximately,
  Pencil,
} from "../../ui/icons/index.js";

// An icon and a word, never a colour alone (ACC-03).
const MARKS = {
  sourced: [BadgeCheck, "ok"],
  estimated: [EqualApproximately, "neutral"],
  unevaluated: [CircleHelp, "warn"],
  personal: [Pencil, "neutral"],
};

/**
 * How far to trust the values of an ingredient.
 * @param {{confidence: "sourced"|"estimated"|"unevaluated"|"personal"}} props
 */
export function ConfidenceLabel({ confidence }) {
  const { t } = useTranslation();
  const [icon, tone] = MARKS[confidence];
  return (
    <Tag icon={icon} tone={tone}>
      {t(`ingredients.confidence.${confidence}`)}
    </Tag>
  );
}
