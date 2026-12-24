import { useState } from "react";

import { isClockAhead } from "../../../domain/sharing/clock.js";
import { isInert } from "../../../domain/sharing/lines.js";
import { Button, ButtonLink } from "../../../ui/components/Button.jsx";
import { Card } from "../../../ui/components/Card.jsx";
import { ReadyHead } from "../../../ui/components/ReadyHead.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Check, Plus, RefreshCw } from "../../../ui/icons/index.js";
import { usePriceTexts } from "../../prices/usePriceTexts.js";
import { ItemImage } from "../../shopping/ItemImage.jsx";
import { amountsOf } from "./amounts.js";
import styles from "./Receive.module.css";

// What a line changes, in a few plain words and never by a sign alone.
function changeOf(line, { t, texts }) {
  const { local, merged, effect } = line;
  const { before, after, added } = amountsOf(line, {}, texts) ?? {};
  if (added || effect === "new") {
    const quantity = added ?? after;
    const text = t("receive.brief.new");
    return { glyph: Plus, text: quantity ? `${text} · ${quantity}` : text };
  }
  if (merged?.status === "taken" && local.status !== "taken") {
    return { glyph: Check, text: t("receive.brief.taken") };
  }
  return {
    glyph: RefreshCw,
    text: before
      ? t("receive.brief.instead", { before, after })
      : t("receive.brief.changed"),
  };
}

function Change({ line }) {
  const { glyph, text } = changeOf(line, usePriceTexts());
  const item = line.merged ?? line.incoming;
  return (
    <li className={styles.change}>
      <ItemImage item={item} />
      <span className={styles.words}>
        <strong>{item.label}</strong>
        <span className={styles.effect}>
          <Icon glyph={glyph} />
          {text}
        </span>
      </span>
    </li>
  );
}

function Changes({ lines, apart }) {
  const { t } = usePriceTexts();
  return (
    <>
      <h2>
        {lines.length > 0
          ? t("receive.brief.changes", { count: lines.length })
          : t("receive.brief.none")}
      </h2>
      {lines.length > 0 && (
        <Card>
          <ul className={styles.lines}>
            {lines.map((line) => (
              <Change key={line.id} line={line} />
            ))}
          </ul>
        </Card>
      )}
      {apart > 0 && <p>{t("receive.brief.apart", { count: apart })}</p>}
    </>
  );
}

/**
 * What a list read with the camera changes in the one already here: the
 * changes made at first, one button, and the way to choose line by line
 * (FUS-40). What is left out, such as a deletion, is said.
 * @param {{preview: object, onMerge: () => void,
 *   onLines: () => void}} props The state of the preview, and what to do.
 */
export function BriefPreview({ preview, onMerge, onLines }) {
  const { t } = usePriceTexts();
  const [now] = useState(() => new Date());
  const { lines, checked, shared, local, targetKey } = preview;
  const { name } = local.shoppingList.find(({ id }) => id === targetKey);
  const changes = lines.filter(({ id }) => checked.has(id));
  const apart = lines.filter((line) => !isInert(line) && !checked.has(line.id));
  return (
    <>
      <ReadyHead
        as="h1"
        title={t("receive.brief.ready")}
        detail={t("receive.brief.have", { name })}
      />
      {isClockAhead(shared.exportedAt, now) && (
        <p className={styles.warning}>{t("receive.clockAhead")}</p>
      )}
      <Changes lines={changes} apart={apart.length} />
      {changes.length > 0 ? (
        <Button variant="primary" wide onClick={onMerge}>
          {t("receive.brief.update")}
        </Button>
      ) : (
        <ButtonLink variant="primary" href={`#/shopping/${targetKey}`}>
          {t("receive.open")}
        </ButtonLink>
      )}
      {changes.length + apart.length > 0 && (
        <Button wide onClick={onLines}>
          {t("receive.brief.lines")}
        </Button>
      )}
    </>
  );
}
