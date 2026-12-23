import { useTranslation } from "react-i18next";

import { DoneSection } from "./DoneSection.jsx";
import styles from "./InStore.module.css";
import { TodoGroups } from "./TodoGroups.jsx";

/**
 * What is left to take, then what was taken or not found.
 * @param {{split: {toTake: object[], taken: object[], notFound: object[]},
 *   order?: string[], onTake: (item: object) => void,
 *   onOptions: (item: object) => void, onPutBack: (item: object) => void,
 *   detail: (item: object) => import("react").ReactNode}} props
 */
export function TripItems(props) {
  const { split, order, onTake, onOptions, onPutBack, detail } = props;
  const { t } = useTranslation();
  const { toTake, taken, notFound } = split;
  const none = toTake.length + taken.length + notFound.length === 0;
  return (
    <div className={styles.content}>
      {/* When all is taken, the header says so in big words. */}
      {none && <p className={styles.message}>{t("inStore.empty")}</p>}
      <TodoGroups
        items={toTake}
        order={order}
        onTake={onTake}
        onOptions={onOptions}
      />
      <DoneSection
        name="taken"
        items={taken}
        onPutBack={onPutBack}
        detail={detail}
      />
      <DoneSection name="notFound" items={notFound} onPutBack={onPutBack} />
    </div>
  );
}
