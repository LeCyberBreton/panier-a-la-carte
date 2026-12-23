import { useState } from "react";
import { useTranslation } from "react-i18next";

import { productsFor } from "../../../domain/prices/history.js";
import { pendingCount, toOrder } from "../../../domain/shopping/drive.js";
import { usePriceTexts } from "../../prices/usePriceTexts.js";
import { UnavailableSheet } from "../inStore/UnavailableSheet.jsx";
import { usePurchase } from "../inStore/usePurchase.js";
import { CopyList } from "./CopyList.jsx";
import styles from "./Drive.module.css";
import shoppingStyles from "../Shopping.module.css";
import { Finish } from "./Finish.jsx";
import { Finished } from "./Finished.jsx";
import { listText } from "./listText.js";
import { OrderItems } from "./OrderItems.jsx";
import { ReceptionItems } from "./ReceptionItems.jsx";
import { useReception } from "./useReception.js";

const STEPS = ["order", "reception"];

function Steps({ step, onChange }) {
  const { t } = useTranslation();
  return (
    <div className={styles.steps}>
      {STEPS.map((name) => (
        <button
          key={name}
          type="button"
          className={styles.step}
          aria-pressed={step === name}
          onClick={() => onChange(name)}
        >
          {t(`drive.step.${name}`)}
        </button>
      ))}
    </div>
  );
}

function Order({ items, mark }) {
  const { texts } = usePriceTexts();
  const waiting = toOrder(items);
  const toggle = (item) =>
    mark(item, item.status === "inCart" ? "todo" : "inCart");
  return (
    <>
      <CopyList text={listText(waiting, texts.quantity)} />
      <OrderItems items={waiting} onToggle={toggle} />
    </>
  );
}

function Reception({ value, mark, reception }) {
  const [asked, setAsked] = useState(null);
  const { items, products, records } = value;
  const choose = async (status, replacement) => {
    const item = asked;
    setAsked(null);
    await mark(item, status, replacement);
  };
  return (
    <>
      <ReceptionItems
        items={items}
        onReceive={(item) => mark(item, "taken")}
        onUnavailable={setAsked}
        onReset={(item) => mark(item, "todo")}
      />
      <Finish pending={pendingCount(items)} onFinish={reception.finish} />
      {asked && (
        <UnavailableSheet
          canMiss
          canMiss
          item={asked}
          choices={productsFor(asked.label, products, records)}
          onClose={() => setAsked(null)}
          onMark={choose}
        />
      )}
    </>
  );
}

/**
 * The two steps of a drive order: the list to copy and put in the basket,
 * then the reception (CRS-40 to CRS-43).
 * @param {{value: object, shopping: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} props The list
 *   with its items, the repositories and how to change the data.
 */
export function Drive({ value, shopping, run }) {
  const { t } = useTranslation();
  const [step, setStep] = useState("order");
  const { mark } = usePurchase(shopping.items, run);
  const { list, items } = value;
  const reception = useReception({ shopping, list, items, run });
  // The result of a validation stays on show, whatever the step (CRS-43).
  if (reception.finished) {
    return <Finished {...reception.finished} onUndo={reception.undo} />;
  }
  if (list.state === "closed") {
    return <p className={shoppingStyles.error}>{t("shopping.closedNotice")}</p>;
  }
  return (
    <>
      <Steps step={step} onChange={setStep} />
      {step === "order" ? (
        <Order items={items} mark={mark} />
      ) : (
        <Reception {...{ value, mark, reception }} />
      )}
    </>
  );
}
