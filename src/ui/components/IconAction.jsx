import { Icon } from "../Icon.jsx";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Ellipsis,
  Pencil,
  Share2,
  Trash2,
  X,
} from "../icons/index.js";
import styles from "./IconAction.module.css";

// The universal actions shown as an icon alone (SIM-13, COL-01).
const GLYPHS = {
  remove: Trash2,
  edit: Pencil,
  duplicate: Copy,
  share: Share2,
  more: Ellipsis,
  close: X,
  previous: ChevronLeft,
  next: ChevronRight,
};

/**
 * A universal action drawn as its icon alone: delete (bin), edit (pencil),
 * duplicate, share, more ("⋯"), close (cross), or the arrows of the weeks (SIM-13, COL-01). The label is the full name read
 * aloud and shown on hover, such as "Delete Lou" (ACC-05); the target is
 * 44 px at least (ACC-01). Delete takes the error colour on a pale ground
 * (COL-02). With an address, it is a link, such as the way to a form.
 * @param {{kind: "remove"|"edit"|"duplicate"|"share"|"more"|"close"|"previous"|"next",
 *   label: string,
 *   href?: string, className?: string}} props And the props of a button.
 */
export function IconAction({ kind, label, href, className, ...rest }) {
  const classes = [styles.action, styles[kind], className];
  const shared = {
    className: classes.filter(Boolean).join(" "),
    "aria-label": label,
    title: label,
    ...rest,
  };
  const icon = <Icon glyph={GLYPHS[kind]} />;
  if (href) {
    return (
      <a href={href} {...shared}>
        {icon}
      </a>
    );
  }
  return (
    <button type="button" {...shared}>
      {icon}
    </button>
  );
}
