import { useTranslation } from "react-i18next";

import { BottomBar } from "../ui/components/BottomBar.jsx";
import {
  BookOpen,
  CalendarDays,
  House,
  LayoutGrid,
  ShoppingBasket,
} from "../ui/icons/index.js";
import { TABS } from "./route.js";

const ICONS = {
  home: House,
  menus: CalendarDays,
  shopping: ShoppingBasket,
  recipes: BookOpen,
  more: LayoutGrid,
};

// The entries that take the colours of another page (C6).
const TONES = { home: "shopping", more: "household" };

/**
 * The bar at the bottom of the screen, within reach of the thumb (UX-01).
 * @param {{tab: string, inert?: boolean}} props The entry on show.
 */
export function NavBar({ tab, inert }) {
  const { t } = useTranslation();
  const items = TABS.map((name) => ({
    href: `#/${name}`,
    text: t(`nav.${name}`),
    icon: ICONS[name],
    tone: TONES[name] ?? name,
    current: name === tab,
  }));
  return <BottomBar label={t("nav.label")} inert={inert} items={items} />;
}
