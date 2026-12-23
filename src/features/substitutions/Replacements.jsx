import { SubstitutionList } from "./SubstitutionList.jsx";
import { useSubstitutions } from "./useSubstitutions.js";

/**
 * The replacements on the sheet of an ingredient: reads them, then lists them.
 * @param {{entry: object, entries: object[], repository: object|null}} props
 *   The ingredient, every ingredient and the personal substitutions.
 */
export function Replacements({ entry, entries, repository }) {
  const { substitutions, loaded, run } = useSubstitutions(repository);
  return (
    loaded && (
      <SubstitutionList
        entry={entry}
        entries={entries}
        substitutions={substitutions}
        repository={repository}
        run={run}
      />
    )
  );
}
