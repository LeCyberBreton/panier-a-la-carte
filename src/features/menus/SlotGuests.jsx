import styles from "./Slot.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * "Who is eating?": one name to tick for each person (MEN-10, A15). A change
 * is a function of the saved guests: another may just have been made.
 * @param {{slot: object, everyone: object[],
 *   set: (changes: (saved: object) => object) => void}} props The slot, the
 *   people of the household and how to change the slot.
 */
export function SlotGuests({ slot, everyone, set }) {
  const { t } = useMenuTexts();
  const toggle = (id) => {
    const off = slot.guests.includes(id);
    set(({ guests }) => ({
      guests: everyone
        .map((person) => person.id)
        .filter((one) => (one === id ? !off : guests.includes(one))),
    }));
  };
  return (
    <fieldset className={styles.guests}>
      <legend className={styles.title}>{t("menus.guestsLegend")}</legend>
      <div className={styles.names}>
        {everyone.map(({ id, name }) => (
          <label key={id} className={styles.name}>
            <input
              type="checkbox"
              checked={slot.guests.includes(id)}
              onChange={() => toggle(id)}
            />
            {name}
          </label>
        ))}
      </div>
      {everyone.length === 0 && <p>{t("menus.nobody")}</p>}
    </fieldset>
  );
}
