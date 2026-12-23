import { useMemo, useState } from "react";

import { saturatedFatOf } from "../../domain/fat/saturatedFat.js";
import { SUBGROUPS } from "../../domain/ingredients/subgroups.js";
import { parseQuantity } from "../../domain/shopping/quantity.js";
import { suggestReplacements } from "../../domain/substitutions/suggest.js";
import { computeVerdict } from "../../domain/verdict/verdict.js";
import { useLines } from "./useLines.js";

// A trial starts as strict as can be: the user relaxes what the person bears.
const STRICT = Object.fromEntries(SUBGROUPS.map((group) => [group, "limited"]));

// The lines that have an ingredient and a quantity: the others say nothing.
function usableLines(entries, lines) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return lines
    .map(({ key, id, text }) => ({
      key,
      entry: byId.get(id),
      quantity: parseQuantity(text),
    }))
    .filter(({ entry, quantity }) => entry && quantity !== null);
}

/**
 * The state of a portion trial: what the person copes with, the lines of the
 * portion, the verdict worked out from them (CAT-10, CAT-12), the saturated fat
 * and the replacements that would make the portion compatible (SUB-03).
 * Nothing is stored: a trial is a way to see how the calculation works.
 * @param {object[]} entries Every ingredient, as the catalogue shows them.
 * @param {string|null} startId An ingredient to start the portion with.
 * @param {object[]} [substitutions] The resolved substitutions.
 */
export function useTrial(entries, startId, substitutions = []) {
  const portion = useLines(startId);
  const [statuses, setStatuses] = useState(STRICT);
  const { lines } = portion;

  const result = useMemo(() => {
    const usable = usableLines(entries, lines);
    return {
      usable,
      fat: saturatedFatOf(usable),
      suggestions: suggestReplacements({
        lines: usable,
        statuses,
        entries,
        substitutions,
      }),
      ...computeVerdict({ lines: usable, statuses }),
    };
  }, [entries, lines, statuses, substitutions]);

  return {
    ...portion,
    statuses,
    result,
    setStatus: (group, status) => setStatuses({ ...statuses, [group]: status }),
  };
}
