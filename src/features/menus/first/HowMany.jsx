import { Card } from "../../../ui/components/Card.jsx";
import { Stepper } from "../../../ui/components/Stepper.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { Person } from "../../../ui/icons/index.js";
import { useMenuTexts } from "../useMenuTexts.js";
import styles from "./First.module.css";

// At least ten at the table (FOY-04); more are added in the household.
const MOST = 12;

/**
 * How many people eat, with "−" and "+": the number, and as many silhouettes,
 * to be understood without reading (A14).
 * @param {{count: number, onChange: (count: number) => void}} props
 */
export function HowMany({ count, onChange }) {
  const { t } = useMenuTexts();
  return (
    <Card as="section" className={styles.question}>
      <h2 className={styles.centred}>{t("menus.first.howMany")}</h2>
      <Stepper
        lessLabel={t("menus.first.less")}
        moreLabel={t("menus.first.more")}
        atLeast={count === 1}
        atMost={count === MOST}
        onLess={() => onChange(count - 1)}
        onMore={() => onChange(count + 1)}
      >
        <span className={styles.count}>{count}</span>
        <span className={styles.people} aria-hidden="true">
          {Array.from({ length: count }, (_value, index) => (
            <Icon key={index} glyph={Person} filled />
          ))}
        </span>
      </Stepper>
    </Card>
  );
}
