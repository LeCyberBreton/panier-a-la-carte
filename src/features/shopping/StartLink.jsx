import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { ShoppingCart } from "../../ui/icons/index.js";

/**
 * The way to the store with a list (I5).
 * @param {{listId: string, store?: object|null, label?: string,
 *   variant?: "primary"|"secondary"}} props The list, the store to shop in if
 *   one is chosen, the name read aloud when several are on screen, and the
 *   props of a link.
 */
export function StartLink({
  listId,
  store = null,
  label,
  variant = "primary",
  ...rest
}) {
  const { t } = useTranslation();
  const place = store ? `/${store.id}` : "";
  return (
    <ButtonLink
      variant={variant}
      icon={ShoppingCart}
      href={`#/shopping/${listId}/store${place}`}
      aria-label={label}
      {...rest}
    >
      {t("inStore.enter")}
    </ButtonLink>
  );
}
