import { useTranslation } from "react-i18next";

import { Button } from "./Button.jsx";

/**
 * The button that shows the next items of a long list (LIS-01), with how many
 * are left. Nothing when there are none.
 * @param {{rest: number, onMore: () => void}} props How many items are left,
 *   and what to do to show more.
 */
export function ShowMore({ rest, onMore }) {
  const { t } = useTranslation();
  if (rest <= 0) {
    return null;
  }
  return (
    <Button variant="secondary" onClick={onMore}>
      {t("ui.showMore", { count: rest })}
    </Button>
  );
}
