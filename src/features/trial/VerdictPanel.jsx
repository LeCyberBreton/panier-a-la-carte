import { SUBGROUPS } from "../../domain/ingredients/subgroups.js";
import { entryName } from "../../domain/ingredients/resolve.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";
import { Icon } from "../../ui/Icon.jsx";
import {
  VerdictAdjust,
  VerdictCompatible,
  VerdictIncompatible,
  VerdictUnevaluated,
} from "../../ui/icons/index.js";

// An icon of its own shape and a word, never a colour alone (ACC-03).
const MARKS = {
  compatible: VerdictCompatible,
  adjust: VerdictAdjust,
  incompatible: VerdictIncompatible,
  unevaluated: VerdictUnevaluated,
};

function Contributions({ detail, names, amount }) {
  const { t } = useIngredientTexts();
  return (
    <ul>
      {detail.contributions.map(({ id, ratio }) => (
        <li key={id}>
          {Number.isFinite(ratio)
            ? t("trial.share", {
                name: names.get(id),
                ratio: amount.format(ratio),
              })
            : t("trial.shareNone", { name: names.get(id) })}
        </li>
      ))}
      {detail.unknown.map(({ id, reason }) => (
        <li key={`${id}-${reason}`}>
          {t(`trial.unknown.${reason}`, { name: names.get(id) })}
        </li>
      ))}
    </ul>
  );
}

function GroupDetail({ subgroup, detail, names, amount }) {
  const { t, group } = useIngredientTexts();
  const { sum, ceiling, exceeded } = detail;
  const head = Number.isFinite(sum)
    ? t("trial.sum", {
        group: group(subgroup),
        sum: amount.format(sum),
        ceiling,
      })
    : t("trial.sumNone", { group: group(subgroup) });
  return (
    <li>
      {head} {exceeded && <strong>{t("trial.over")}</strong>}
      <Contributions detail={detail} names={names} amount={amount} />
    </li>
  );
}

function Detail({ result, entries }) {
  const { language } = useIngredientTexts();
  const names = new Map(entries.map((e) => [e.id, entryName(e, language)]));
  const amount = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  return (
    <ul className={styles.detail}>
      {SUBGROUPS.filter((g) => result.groups[g]).map((subgroup) => (
        <GroupDetail
          key={subgroup}
          subgroup={subgroup}
          detail={result.groups[subgroup]}
          names={names}
          amount={amount}
        />
      ))}
    </ul>
  );
}

/**
 * The verdict of the portion, with the calculation behind it (CAT-12).
 * @param {{result: {verdict: string, groups: object}, entries: object[]}} props
 */
export function VerdictPanel({ result, entries }) {
  const { t } = useIngredientTexts();
  const { verdict, groups } = result;
  return (
    <section className={styles.verdict} aria-label={t("trial.verdict.label")}>
      <p className={styles.word}>
        <Icon glyph={MARKS[verdict]} /> {t(`trial.verdict.${verdict}`)}
      </p>
      <p>{t(`trial.why.${verdict}`)}</p>
      {Object.keys(groups).length === 0 ? (
        <p>{t("trial.none")}</p>
      ) : (
        <>
          <h2>{t("trial.detail")}</h2>
          <Detail result={result} entries={entries} />
        </>
      )}
    </section>
  );
}
