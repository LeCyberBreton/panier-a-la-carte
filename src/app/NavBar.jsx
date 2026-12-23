import { useTranslation } from "react-i18next";

import { BottomBar } from "../ui/components/BottomBar.jsx";
import {
  BookOpen,
  CalendarDays,
  NotebookPen,
  ShoppingBasket,
  Users,
} from "../ui/icons/index.js";

// Only the functions that are delivered have an entry.
const PAGES = [
  ["shopping", ShoppingBasket],
  ["menus", CalendarDays],
  ["recipes", BookOpen],
  ["journal", NotebookPen],
  ["household", Users],
];

/**
 * The bar at the bottom of the screen, within reach of the thumb (UX-01).
 * @param {{page: string, inert?: boolean}} props The screen on show.
 */
export function NavBar({ page, inert }) {
  const { t } = useTranslation();
  const items = PAGES.map(([name, icon]) => ({
    href: `#/${name}`,
    text: t(`nav.${name}`),
    icon,
    tone: name,
    current: name === page,
  }));
  return <BottomBar label={t("nav.label")} inert={inert} items={items} />;
}
